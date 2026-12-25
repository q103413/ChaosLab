import {
  $,
  esc,
  ico,
  btn,
  pill,
  tile,
  num,
  clock,
  stamp,
  row,
  tools,
  between,
  panel,
  grid,
  table,
  select,
  tabs,
  bar,
  hint,
  stack,
  metrics,
  plot,
  draw,
  feature,
  api,
  download,
  toast,
  icons,
  close,
  modal,
  page,
  go,
  screen,
  guard,
  init,
} from './ui.js'
const purple = '#784be8',
  blue = '#3375ee',
  green = '#0aaa80',
  orange = '#e88622',
  red = '#db3e5f'
const nav = [
  ['home', '实验概览', 'layout-dashboard', '故障实验室'],
  ['catalog', '故障场景', 'blocks'],
  ['create', '编排实验', 'sliders-horizontal'],
  ['live', '实时观测', 'activity', '监测与分析'],
  ['history', '实验报告', 'history'],
  ['compare', '对比分析', 'git-compare-arrows'],
]
const modes = {
  pause: ['消费暂停', 'pause', '暂停选中线程的消息投递，观察积压与恢复。', purple],
  latency: ['响应延迟', 'timer', '延迟消息确认，验证超时重试带来的重复。', blue],
  drop: ['消息丢失', 'unplug', '丢弃目标线程中每四条消息的第一条。', orange],
  duplicate: ['重复投递', 'copy', '目标线程对同一消息发出两次确认。', green],
  slow: ['处理限流', 'gauge', '目标线程只处理三分之一的消息。', '#c653a8'],
  crash: ['线程宕机', 'zap', '终止指定 Worker，恢复时创建新线程。', red],
}
const phases = { warm: '预热中', fault: '注入中', drain: '恢复中', done: '已结束' }
const help = [
  '本地沙箱使用 3 个 Node.js Worker。所有操作仅影响本服务生成的消息和工作线程。',
  '预热 3 秒，注入 5 至 30 秒，撤销故障后停止生产，等待在途确认。恢复耗时包含延迟消息观察窗口，最长等待 5 秒。',
  '每个 ID 仅首次确认计入有效消费。重试开启时，每 500 ms 重投未确认消息。报告记录最多 60 次实验。',
]
let type = 'pause',
  current,
  history = [],
  tab = 'lag',
  selected,
  timer
const label = (s) => modes[s.type][0] + ' · ' + stamp(s.start)
const reports = (a) =>
  table(
    ['故障场景', '目标', '投递量', '未确认', '重复确认', '恢复耗时', '开始时间', '操作'],
    a.map((s) => [
      row(tile(modes[s.type][1], modes[s.type][3]), modes[s.type][0]),
      'Worker 0' + (s.target + 1),
      num(s.sent),
      s.lag,
      s.duplicates,
      s.recoveryMs == null ? '—' : s.recoveryMs + ' ms',
      stamp(s.start),
      btn('report:' + s.start, '报告', 'file-text', 'link'),
    ]),
    '尚无实验记录，选择上方场景开始第一次实验',
  )
const cards = () =>
  grid(
    'three',
    ...Object.entries(modes).map(([id, [title, icon, note, c]]) =>
      panel(
        row(tile(icon, c), title),
        stack('<p>' + note + '</p>', btn('choose:' + id, '配置实验', 'arrow-right', 'link')),
      ),
    ),
  )
const stats = (s) =>
  metrics([
    ['send', '已生产', num(s?.sent || 0), '条', '不含重试', blue],
    [
      'circle-check',
      '有效消费',
      num(s?.unique || 0),
      '条',
      '按消息 ID 去重',
      green,
      s?.history.map((v) => v.ack),
    ],
    ['layers', '未确认消息', num(s?.lag || 0), '条', '生产 − 有效消费', orange, s?.history.map((v) => v.lag)],
    ['copy', '重复确认', num(s?.duplicates || 0), '次', '重试 ' + num(s?.retries || 0) + ' 次', purple],
  ])
function graph(s) {
  const box = (x, y, text, c) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="135" height="46" rx="11" stroke="' +
    c +
    '" fill="' +
    c +
    '0c"/><circle cx="' +
    (x + 18) +
    '" cy="' +
    (y + 23) +
    '" r="4" fill="' +
    c +
    '"/><text x="' +
    (x + 79) +
    '" y="' +
    (y + 28) +
    '" font-size="14" text-anchor="middle" fill="#334261">' +
    text +
    '</text>'
  return (
    '<svg viewBox="0 0 610 210" style="display:block;width:100%;max-height:240px;margin:18px auto 0"><g stroke="' +
    purple +
    '" fill="none" opacity=".55" stroke-width="2" stroke-dasharray="5 4"><path d="M140 105 H470 M140 105 C190 105 180 35 237 35 H373 C430 35 420 105 470 105 M140 105 C190 105 180 175 237 175 H373 C430 175 420 105 470 105"><animate attributeName="stroke-dashoffset" values="36;0" dur="1.6s" repeatCount="indefinite"/></path></g>' +
    box(5, 82, '消息生产端', blue) +
    [0, 1, 2]
      .map((i) =>
        box(237, 12 + i * 70, 'Worker 0' + (i + 1), s?.phase === 'fault' && s.target === i ? red : purple),
      )
      .join('') +
    box(470, 82, '去重 / 确认', green) +
    '</svg>'
  )
}
async function render() {
  clearTimeout(timer)
  const state = await api('state')
  current = state.active
  history = state.history
  const s = current || history[0],
    running = s && s.phase !== 'done'
  const create = btn(
    running ? 'go:live' : 'go:create',
    running ? '查看实验' : '新建实验',
    running ? 'activity' : 'plus',
    'primary',
  )
  const active = pill(s ? phases[s.phase] : '待运行', running ? orange : green)
  switch (page()) {
    case 0:
      screen(
        '本地消息管道 · 3 个 Worker · ' + history.length + ' 份实验记录',
        btn('go:history', '实验报告', 'file-text') + create,
        grid(
          'split',
          panel('消息管道拓扑', graph(s), active),
          feature(
            'zap',
            '快速实验',
            '模拟线程宕机',
            '<p>本地隔离 · 自动恢复</p>' +
              hint('终止一个工作线程，观察剩余线程的消费、积压和恢复后重试效果。'),
            btn('choose:crash', '配置宕机实验', 'play', 'primary'),
          ),
        ) +
          between('<h2>故障场景</h2>', btn('go:catalog', '场景库', 'arrow-right', 'link')) +
          '<div class="block">' +
          cards() +
          '</div>' +
          panel('最近实验', reports(history.slice(0, 4))),
      )
      break
    case 1:
      screen(
        '选择一种故障，设置目标、速率和持续时间',
        create,
        cards() + panel('实验范围', stack(...help.map(hint))),
      )
      break
    case 2:
      screen(
        '只操作本地测试线程，不连接外部主机',
        '',
        grid(
          '',
          panel(
            '注入配置',
            stack(
              '<label>故障场景' +
                select(
                  'type',
                  Object.entries(modes).map(([k, v]) => [k, v[0]]),
                  type,
                ) +
                '</label>',
              '<label>目标线程' +
                select(
                  'target',
                  [0, 1, 2].map((i) => [i, 'Worker 0' + (i + 1)]),
                  0,
                ) +
                '</label>',
              '<label>注入时长' +
                select(
                  'seconds',
                  [5, 10, 20, 30].map((i) => [i, i + ' 秒']),
                  5,
                ) +
                '</label>',
              '<label>总生产速率' +
                select(
                  'rate',
                  [30, 90, 300, 600].map((i) => [i, i + ' 条 / 秒']),
                  90,
                ) +
                '</label>',
              '<label>延迟参数 / 恢复观察窗口' +
                select(
                  'delay',
                  [300, 600, 1200].map((i) => [i, i + ' ms']),
                  600,
                ) +
                '</label>',
              '<label>超时重试' +
                select(
                  'retry',
                  [
                    [1, '开启 · 500 ms'],
                    [0, '关闭'],
                  ],
                  1,
                ) +
                '</label>',
              running ? create : btn('run', '启动实验', 'play', 'primary'),
            ),
          ),
          panel('实验流程', graph() + stack(hint(modes[type][2]), ...help.slice(1).map(hint))),
        ),
      )
      $('#type').onchange = (e) => {
        type = e.target.value
        $('.hint').textContent = modes[type][2]
      }
      break
    case 3:
      if (!s) {
        screen('暂未创建实验', create, cards())
        break
      }
      screen(
        label(s),
        running
          ? (s.phase === 'drain' ? '' : btn('recover', '提前恢复', 'rotate-ccw')) +
              btn('stop', '终止实验', 'square', 'danger')
          : btn('export:' + s.start, '导出 JSON', 'download') + create,
        stats(s) +
          grid(
            'split',
            panel(
              '运行轨迹',
              plot,
              tabs(
                'metric',
                [
                  ['lag', '积压'],
                  ['latency', '确认延迟'],
                  ['ack', '确认数'],
                ],
                tab,
              ),
            ),
            panel(
              '实验时间线',
              stack(...s.events.map((e) => hint(clock(e.time) + ' · ' + esc(e.text)))),
              active,
            ),
          ) +
          panel('线程状态', graph(s), pill(modes[s.type][0], purple)),
      )
      draw(
        s.history.map((v) => ((v.time - s.start) / 1000).toFixed(1) + 's'),
        [
          [
            { lag: '积压条数', latency: '区间平均延迟', ack: '区间新增确认' }[tab],
            s.history.map((v) => v[tab]),
            purple,
          ],
        ],
        tab === 'latency' ? ' ms' : '',
      )
      break
    case 4:
      screen('本机最近 60 次实验', create, panel('实验历史', reports(history)))
      break
    case 5: {
      if (history.length < 2) {
        screen(
          '至少需要两次已结束实验',
          create,
          hint('建议对同一故障分别启用和关闭重试，比较未确认量和重复确认。'),
        )
        break
      }
      const opts = history.map((s, i) => [i, label(s)])
      selected ||= [0, 1]
      const [a, b] = selected.map((i) => history[i])
      screen(
        '选择两份报告，比较容错策略',
        '',
        panel(
          '实验对照',
          stack(
            tools(select('left', opts, selected[0]), select('right', opts, selected[1])),
            table(
              ['指标', '实验 A', '实验 B'],
              [
                ['重试策略', a.retry ? '开' : '关', b.retry ? '开' : '关'],
                ...Object.entries({
                  seconds: '故障时长 s',
                  rate: '生产速率',
                  sent: '投递总量',
                  unique: '唯一确认',
                  lag: '未确认',
                  duplicates: '重复',
                  retries: '重试',
                  recoveryMs: '恢复 ms',
                }).map(([k, n]) => [n, a[k] ?? '—', b[k] ?? '—']),
              ],
            ),
          ),
        ),
      )
      ;['left', 'right'].forEach(
        (id, i) =>
          ($('#' + id).onchange = guard((e) => {
            selected[i] = +e.target.value
            return render()
          })),
      )
      break
    }
  }
  if (running && [0, 3].includes(page())) timer = setTimeout(guard(render), 850)
}
async function action(cmd, arg) {
  if (cmd === 'choose') {
    type = arg
    return go('create')
  }
  if (cmd === 'run') {
    const val = (k) => +$('#' + k).value
    await api('run', {
      type,
      target: val('target'),
      seconds: val('seconds'),
      rate: val('rate'),
      delay: val('delay'),
      retry: !!val('retry'),
    })
    return go('live')
  }
  if (cmd === 'recover' || cmd === 'stop') await api(cmd)
  if (cmd === 'metric') tab = arg
  if (cmd === 'report' || cmd === 'export') {
    const s = history.find((x) => x.start === +arg)
    if (cmd === 'export') return download('chaos-' + arg + '.json', s)
    return modal(
      label(s),
      stack(
        hint(
          '目标 Worker 0' +
            (s.target + 1) +
            ' · ' +
            s.rate +
            ' 条/秒 · ' +
            (s.retry ? '开启' : '关闭') +
            '重试',
        ),
        hint('唯一确认 ' + s.unique + ' / ' + s.sent + ' · 重复 ' + s.duplicates + ' · 未确认 ' + s.lag),
        ...s.events.map((e) => clock(e.time) + ' · ' + esc(e.text)),
        btn('export:' + arg, '导出完整轨迹', 'download', 'primary'),
      ),
    )
  }
  await render()
}
init({
  name: 'ChaosLab',
  repo: 'ChaosLab',
  nav,
  color: purple,
  help,
  render,
  action,
  status: () => pill('隔离沙箱', purple),
})
