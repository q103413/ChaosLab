import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
export const port = 4312
export const types = ['pause', 'latency', 'drop', 'duplicate', 'slow', 'crash']
if (!isMainThread) {
  const seen = new Set()
  parentPort.on('message', ({ id, fault }) => {
    if (fault === 'drop' && id % 4 === 0) return
    if (fault === 'slow' && Math.floor(id / 3) % 3 !== 0) return
    const respond = () => {
      const duplicate = seen.has(id)
      seen.add(id)
      parentPort.postMessage({ id, duplicate })
    }
    if (fault === 'latency') setTimeout(respond, workerData.delay)
    else {
      respond()
      if (fault === 'duplicate') respond()
    }
  })
}

export function experiment(opts, onFinish = () => {}) {
  const { type, seconds, rate, target, retry = true, delay = 600 } = opts
  if (
    !types.includes(type) ||
    ![0, 1, 2].includes(target) ||
    ![5, 10, 20, 30].includes(seconds) ||
    ![30, 90, 300, 600].includes(rate) ||
    ![300, 600, 1200].includes(delay)
  )
    throw Error('参数不在实验范围内')
  const start = Date.now(),
    pending = new Map(),
    acked = new Set(),
    workers = []
  const s = {
    type,
    seconds,
    rate,
    target,
    retry,
    delay,
    start,
    phase: 'warm',
    sent: 0,
    unique: 0,
    duplicates: 0,
    retries: 0,
    lag: 0,
    history: [],
    events: [],
    latency: 0,
  }
  const log = (text) => s.events.unshift({ time: Date.now(), text })
  let tick,
    last = 0,
    elapsed = 0,
    count = 0
  function launch(i) {
    const w = new Worker(new URL(import.meta.url), { workerData: { delay } })
    workers[i] = w
    w.on('message', ({ id }) => {
      if (s.phase === 'done') return
      if (acked.has(id)) {
        s.duplicates++
        return
      }
      acked.add(id)
      s.unique++
      elapsed += Date.now() - pending.get(id).created
      count++
      pending.delete(id)
    })
    w.on('error', (e) => {
      log(e.message)
      finish('线程异常')
    })
  }
  function deliver(id, record) {
    const fault = s.phase === 'fault' && id % 3 === target ? type : ''
    record.last = Date.now()
    if (fault !== 'pause' && fault !== 'crash') workers[id % 3].postMessage({ id, fault })
  }
  function recover() {
    if (s.phase === 'done' || s.phase === 'drain') return
    if (s.phase === 'fault' && type === 'crash') launch(target)
    s.phase = 'drain'
    s.recovered = Date.now()
    log('故障已撤销，正在等待在途消息')
  }
  function finish(reason) {
    if (s.phase === 'done') return
    clearInterval(tick)
    s.phase = 'done'
    s.end = Date.now()
    s.lag = pending.size
    s.recoveryMs = s.recovered && !s.lag ? s.end - s.recovered : null
    workers.forEach((w) => w.terminate())
    log(reason)
    onFinish(s)
  }
  for (let i = 0; i < 3; i++) launch(i)
  log('已启动 3 个独立 Worker，预热 3 秒')
  tick = setInterval(() => {
    const now = Date.now(),
      age = now - start
    if (age >= 3000 && s.phase === 'warm') {
      s.phase = 'fault'
      log('向 worker-0' + (target + 1) + ' 注入故障')
      if (type === 'crash') workers[target].terminate()
    }
    if (s.phase === 'fault' && age >= seconds * 1000 + 3000) recover()
    if (s.phase !== 'drain')
      for (let i = 0; i < rate / 10; i++) {
        const id = s.sent++,
          record = { created: now }
        pending.set(id, record)
        deliver(id, record)
      }
    if (retry)
      for (const [id, r] of pending)
        if (now - r.last >= 500) {
          s.retries++
          deliver(id, r)
        }
    s.lag = pending.size
    if (age - last >= 500) {
      s.latency = count ? Math.round(elapsed / count) : 0
      s.history.push({ time: now, lag: s.lag, latency: s.latency, phase: s.phase, ack: count })
      elapsed = count = 0
      last = age
    }
    if (s.phase === 'drain' && ((!pending.size && now - s.recovered > delay) || now - s.recovered > 5000))
      finish(pending.size ? '排空超时，仍有未确认消息' : '实验完成，所有消息已确认')
  }, 100)
  return { s, recover, stop: () => finish('手动终止') }
}
let current
const file = '.data/history.json'
const history = () => (existsSync(file) ? JSON.parse(readFileSync(file)) : [])
export function api(route, b) {
  if (route === 'run') {
    if (current && current.s.phase !== 'done') throw Error('已有运行中的实验')
    current = experiment(b, (s) => {
      mkdirSync('.data', { recursive: true })
      writeFileSync(file, JSON.stringify([s, ...history()].slice(0, 60)))
    })
  }
  if (route === 'recover') current?.recover()
  if (route === 'stop') current?.stop()
  return { active: current?.s, history: history() }
}
