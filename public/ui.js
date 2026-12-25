import { scene } from './scene.js'
const suites = [
  ['DataDoctor', 'DataDoctor', 'activity', '#41eac0', '#007d6b'],
  ['LakeHouseLab', 'LakeHouseLab', 'layers-3', '#59ceff', '#0069ac'],
  ['ChaosLab', 'ChaosLab', 'zap', '#b79aff', '#7038d1'],
  ['BigData-Playground', 'BigData Playground', 'chart-no-axes-column', '#ffab61', '#b54a0d'],
]
let motion = localStorage.motion
  ? localStorage.motion === 'yes'
  : !matchMedia('(prefers-reduced-motion: reduce)').matches
let light = localStorage.theme === 'light'
let stopScene, lastPage, drawArgs
const iconBtn = (cmd, icon, label) =>
  `<button type="button" class="bare icon" data-do="${cmd}" title="${label}" aria-label="${label}">${ico(icon)}</button>`
function settingsBar() {
  return (
    iconBtn('find', 'search', '快速跳转 (Ctrl + K)') +
    iconBtn('motion', motion ? 'waves' : 'pause', motion ? '关闭动效' : '开启动效') +
    iconBtn('theme', light ? 'moon' : 'sun', light ? '切换深色' : '切换浅色') +
    iconBtn(
      'full',
      document.fullscreenElement ? 'minimize' : 'maximize',
      document.fullscreenElement ? '退出全屏' : '进入全屏',
    ) +
    iconBtn('help', 'circle-help', '使用指南')
  )
}
function apply() {
  const [repo, , , accent, ink] = suites.find((x) => x[0] === settings.repo)
  const b = document.body
  b.dataset.theme = light ? 'light' : 'dark'
  b.dataset.repo = repo
  b.classList.toggle('still', !motion)
  b.style.setProperty('--accent', accent)
  b.style.setProperty('--a', light ? ink : accent)
  if ($('#actions')) {
    $('#actions').innerHTML = settingsBar()
    icons()
  }
  stopScene?.()
  if ($('.scene')) stopScene = scene(repo, $('.scene'), motion)
  if (drawArgs && $('#plot')) {
    chart?.dispose()
    chart = null
    draw(...drawArgs)
  }
}
function launcher() {
  modal(
    '工作台切换',
    stack(
      ...suites.map(
        ([repo, name, icon, color], i) =>
          `<a class="switcher" href="http://127.0.0.1:${4310 + i}" target="_blank" rel="noopener">${tile(icon, color)}<b>${name}</b><span class="push"></span>${repo === settings.repo ? '当前应用' : ico('arrow-up-right')}</a>`,
      ),
    ),
  )
}
function find() {
  modal(
    '快速跳转',
    stack(
      '<input id="find" autocomplete="off" aria-label="搜索页面" placeholder="搜索页面名称，按 Enter 打开">',
      '<div id="matches"></div>',
    ),
  )
  const input = $('#find')
  const filter = () => {
    const results = settings.nav.filter(([id, name]) =>
      (name + id).toLowerCase().includes(input.value.trim().toLowerCase()),
    )
    $('#matches').innerHTML =
      results.map(([key, name, icon]) => btn('go:' + key, name, icon, 'match bare')).join('') ||
      hint('没有找到页面')
    icons()
  }
  filter()
  input.focus()
  input.oninput = filter
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#matches button')?.click()
  }
}
function visual(icon, data, c, k, value) {
  if (['heart-pulse', 'shield-check'].includes(icon)) {
    const progress = icon === 'heart-pulse' ? Number(value) : value === '通过' ? 100 : parseFloat(value)
    if (!Number.isFinite(progress)) return ''
    return `<svg class="meter" style="--c:${c}" viewBox="0 0 80 80" aria-hidden="true">
  <circle fill="none" cx="40" cy="40" r="35" stroke="currentColor" stroke-dasharray="1 4" stroke-width="3" opacity=".45"/>
  <g fill="none" stroke-width="6" stroke-linecap="round" transform="rotate(135 40 40)">
   <circle cx="40" cy="40" r="26" stroke="currentColor" pathLength="100" opacity=".13" stroke-dasharray="75 100"/>
   <circle class="arc" cx="40" cy="40" r="26" pathLength="100" stroke="currentColor" stroke-dasharray="${progress * 0.75} 100"/>
  </g>
  <path d="${icon === 'heart-pulse' ? 'M23 41H32L36 33L41 47L45 39H57' : 'M30 41L37 48L51 33'}" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round"/></svg>`
  }
  if (icon === 'server' || icon === 'layers' || icon === 'triangle-alert') {
    const rows = data.slice(-16),
      max = Math.max(...rows, 1)
    return (
      '<div class="spark bars" style="--c:' +
      c +
      '">' +
      rows
        .map((n, i) => '<i style="height:' + Math.max(4, (100 * n) / max) + '%;--i:' + i + '"></i>')
        .join('') +
      '</div>'
    )
  }
  return spark(data.slice(-40), c, k)
}
function bind() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.body.classList.remove('open')
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog').open) {
      e.preventDefault()
      find()
    }
  })
  document.addEventListener('fullscreenchange', () => {
    if ($('#actions')) {
      $('#actions').innerHTML = settingsBar()
      icons()
    }
  })
  document.addEventListener('pointermove', (e) => {
    if (!motion || e.pointerType === 'touch') return
    const panel = e.target.closest('.panel')
    if (!panel) return
    const r = panel.getBoundingClientRect()
    panel.style.setProperty('--x', e.clientX - r.left + 'px')
    panel.style.setProperty('--y', e.clientY - r.top + 'px')
  })
}
export const $ = (q) => document.querySelector(q)
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const ico = (n) => (n ? '<i data-lucide="' + n + '"></i>' : '')
export const btn = (cmd, text, icon = '', cls = '') =>
  `<button class="${cls}" data-do="${cmd}">${ico(icon)}${text}</button>`
export const pill = (t, c = '#148b6c') =>
  `<span class="pill" style="--c:${c}"><i class="dot"></i>${esc(t)}</span>`
export const tile = (i, c = 'var(--a)') => `<span class="tile" style="--c:${c}">${ico(i)}</span>`
export const num = (v) => Number(v).toLocaleString('en-US')
export const clock = (v) => new Date(v).toTimeString().slice(0, 8)
export const stamp = (v) => new Date(v).toLocaleString('sv-SE')
export const row = (...a) => '<div class="row">' + a.join('') + '</div>'
export const tools = (...a) => '<div class="tools">' + a.join('') + '</div>'
export const between = (...a) => '<div class="between">' + a.join('') + '</div>'
export const panel = (title, body, action = '', cls = '') =>
  `<section class="panel ${cls}">${between('<h2>' + title + '</h2>', action)}${body}</section>`
export const grid = (cls, ...a) => `<div class="grid ${cls}">${a.join('')}</div>`
export const table = (heads, rows, empty = '暂无记录') =>
  `<div class="scroll"><table><thead><tr>${heads.map((n) => '<th>' + n + '</th>').join('')}</tr></thead><tbody>${rows.map((r) => '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('')}</tbody></table>${rows.length ? '' : '<div class="empty">' + empty + '</div>'}</div>`
export const select = (id, items, val) =>
  `<select aria-label="${id}" id="${id}">${items.map(([k, v]) => `<option value="${esc(k)}" ${k == val ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`
export const tabs = (cmd, opts, val) =>
  '<div class="segment">' +
  opts.map(([k, v]) => btn(cmd + ':' + k, v, '', val == k ? 'on' : '')).join('') +
  '</div>'
export const bar = (v, c) =>
  `<div class="bar"><i style="width:${Math.min(100, Math.max(0, v))}%;background:${c || 'var(--a)'}"></i></div>`
export const hint = (t) => '<div class="hint">' + t + '</div>'
export const stack = (...a) => '<div class="stack block">' + a.join('') + '</div>'
export const spark = (data, c, k) => {
  const values = data.filter(Number.isFinite)
  if (values.length < 2) return ''
  const min = Math.min(...values),
    max = Math.max(...values)
  const pts = values
    .map((x, i) => [(i * 100) / (values.length - 1), 32 - (26 * (x - min)) / (max - min || 1)].join(','))
    .join(' ')
  return `<svg class="spark" viewBox="-2 0 104 42"><defs><linearGradient id="s${k}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".23"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><polygon points="0,42 ${pts} 100,42" fill="url(#s${k})"/><polyline points="${pts}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="${c}"/></svg>`
}
export const metrics = (items) =>
  grid(
    'four',
    ...items.map(
      ([icon, title, value, unit, note, c, data = []], k) =>
        `<div class="panel metric" style="--c:${c}">${row(tile(icon, c), title)}<b>${value}<small>${unit}</small></b><small>${note}</small>${visual(icon, data, c, k, value)}</div>`,
    ),
  )
export const plot = '<div class="chart" id="plot"></div>'
let chart
export function draw(labels, series, unit = '', max, kind = 'line') {
  if (!$('#plot')) return
  drawArgs = [labels, series, unit, max, kind]
  const colors = light
    ? series.map((s) => s[2])
    : [
        suites.find((s) => s[0] === settings.repo)[3],
        settings.repo === 'LakeHouseLab'
          ? '#9580ff'
          : settings.repo === 'BigData-Playground'
            ? '#ad91ff'
            : '#6f96ff',
        '#d591ff',
        '#ffb566',
        '#61ddd4',
      ]
  const muted = light ? '#536783' : '#93a8c1',
    fg = light ? '#35435e' : '#bfd0e2'
  const animate = motion && !document.body.classList.contains('recurring')
  chart = echarts.init($('#plot'), null, { renderer: 'svg' })
  chart.setOption({
    color: colors,
    animation: animate,
    animationDuration: 650,
    animationEasing: 'cubicOut',
    textStyle: { fontFamily: 'Segoe UI, Microsoft YaHei, sans-serif', color: muted },
    legend: {
      left: 0,
      top: 0,
      itemWidth: 10,
      itemHeight: 7,
      icon: 'roundRect',
      itemGap: 22,
      textStyle: { color: fg },
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      renderMode: 'richText',
      backgroundColor: light ? '#fff' : '#152435',
      borderColor: light ? '#e1e9f2' : '#2c425a',
      textStyle: { color: fg },
      axisPointer: { type: 'line', lineStyle: { color: muted, type: 'dashed' } },
      valueFormatter: (v) => (v == null ? '—' : v + unit),
    },
    grid: { left: 3, right: 16, bottom: 6, top: 47, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: kind === 'bar',
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { margin: 14, hideOverlap: true, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      max,
      interval: max === 100 ? 25 : undefined,
      splitNumber: 4,
      axisLabel: { formatter: '{value}' + unit, fontSize: 11 },
      splitLine: { lineStyle: { type: 'dashed', color: light ? '#e6ebf3' : '#263144' } },
    },
    series: series.map(([name, data], i) => {
      const color = colors[i % colors.length]
      const fade = (x, y) =>
        new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: color + x },
          { offset: 1, color: color + y },
        ])
      return {
        name,
        data,
        type: kind,
        smooth: 0.32,
        showSymbol: false,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { width: 2.3, shadowColor: color + '70', shadowBlur: 7 },
        barMaxWidth: 22,
        barGap: '24%',
        itemStyle: { borderRadius: [4, 4, 1, 1], color: kind === 'bar' ? fade('ff', '67') : color },
        areaStyle: { color: fade('46', '01') },
        markPoint:
          kind === 'line' && data.length && data.at(-1) != null
            ? {
                silent: true,
                symbol: 'circle',
                symbolSize: 7,
                data: [{ coord: [data.length - 1, data.at(-1)] }],
                itemStyle: {
                  color,
                  borderWidth: 1.5,
                  borderColor: light ? 'white' : '#effaff',
                  shadowBlur: 9,
                  shadowColor: color,
                },
                label: { show: false },
              }
            : undefined,
      }
    }),
  })
}
window.addEventListener('resize', () => chart?.resize())
export const art = '<canvas class="scene" aria-hidden="true"></canvas>'
export const feature = (icon, title, headline, content, buttons) =>
  `<section class="panel feature">${art}<h2>${ico(icon)}${title}</h2><h3>${headline}</h3>${content}${tools(buttons)}</section>`
export const api = async (path, body = {}) => {
  const resp = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await resp.json()
  if (!resp.ok) throw Error(data.error || '请求失败')
  return data
}
export function download(name, v) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([typeof v === 'string' ? v : JSON.stringify(v, null, 2)], { type: 'text/plain;charset=utf-8' }),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
let timer, settings
export function toast(msg) {
  const el = $('#toast')
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => el.classList.remove('show'), 3400)
}
export const icons = () => lucide.createIcons()
export const close = () => $('dialog').close()
export function modal(title, html) {
  const d = $('dialog')
  d.innerHTML = between('<h2>' + esc(title) + '</h2>', btn('close', '', 'x', 'bare')) + html
  if (!d.open) d.showModal()
  icons()
}
export const page = () =>
  Math.max(
    0,
    settings.nav.findIndex((t) => t[0] === location.hash.slice(1)),
  )
export const go = (k) => {
  close()
  location.hash = k
}
export function screen(sub, actions, body, title) {
  stopScene?.()
  stopScene = null
  drawArgs = null
  const previousScroll = [...document.querySelectorAll('main .scroll')].map((el) => el.scrollLeft)
  chart?.dispose()
  chart = null
  const old = lastPage
  lastPage = page()
  document.body.classList.toggle('recurring', old === lastPage)
  document.body.classList.toggle('home', lastPage === 0)
  const { nav, group, status } = settings,
    idx = page()
  document.querySelectorAll('.nav').forEach((el, i) => el.classList.toggle('active', i === idx))
  $('header').innerHTML =
    '<button id="menu" class="bare" data-do="menu" aria-label="菜单">' +
    ico('menu') +
    '</button><div class="row crumb">' +
    ico('panels-top-left') +
    ' 工作空间 ' +
    ico('chevron-right') +
    '<strong>' +
    nav[idx][1] +
    '</strong></div><div class="push"></div>' +
    status() +
    '<i class="divider"></i>' +
    '<div id="actions" class="row">' +
    settingsBar() +
    '</div>'
  document.title = nav[idx][1] + ' · ' + settings.name
  $('main').innerHTML =
    '<div class="between headline"><div><h1>' +
    (title || nav[idx][1]) +
    '</h1><p>' +
    sub +
    '</p></div>' +
    tools(actions) +
    '</div>' +
    body
  icons()
  if (old === lastPage)
    document.querySelectorAll('main .scroll').forEach((el, i) => {
      el.scrollLeft = previousScroll[i] || 0
    })
  if ($('.scene')) stopScene = scene(settings.repo, $('.scene'), motion)
  if (!motion) document.querySelectorAll('svg').forEach((el) => el.pauseAnimations?.())
  if (motion && old !== lastPage && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('main > .headline, main > .grid > .panel, main > .panel').forEach((el, i) => {
      el.animate(
        [
          { transform: 'translateY(10px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 350, easing: 'cubic-bezier(.2,.7,.2,1)', delay: Math.min(i, 7) * 36, fill: 'backwards' },
      )
    })
  }
}
export const guard =
  (fn) =>
  async (...a) => {
    try {
      await fn(...a)
    } catch (e) {
      if ($('dialog').open) {
        $('dialog').querySelector('.danger-msg')?.remove()
        $('dialog').insertAdjacentHTML('beforeend', '<p class="danger danger-msg">' + esc(e.message) + '</p>')
      } else toast(e.message)
      if (!$('main h1'))
        $('main').innerHTML = '<h1>加载失败</h1><p>' + esc(e.message) + '</p>' + btn('reload', '重试')
    }
  }
export function init(cfg) {
  settings = cfg
  apply()
  bind()
  $('aside').innerHTML =
    '<a class="brand" href="#' +
    cfg.nav[0][0] +
    '"><img src="/logo.svg" alt="">' +
    cfg.name +
    '</a>' +
    cfg.nav
      .map(
        ([k, name, i, section]) =>
          (section ? '<div class="section">' + section + '</div>' : '') +
          '<a class="nav" href="#' +
          k +
          '">' +
          ico(i) +
          name +
          '</a>',
      )
      .join('') +
    '<div class="foot">' +
    btn('suite', '切换工作台' + ico('chevrons-up-down'), 'blocks', 'launcher') +
    '<a class="nav-link row bare" target="_blank" rel="noopener" href="https://github.com/q103413/' +
    cfg.repo +
    '">' +
    ico('github') +
    ' GitHub 仓库 ' +
    ico('arrow-up-right') +
    '</a><div class="row profile"><div class="avatar"><i data-lucide="monitor"></i></div><div><b>本地工作区</b><small>Local workspace</small></div></div></div>'
  icons()
  document.addEventListener(
    'click',
    guard(async (e) => {
      const target = e.target.closest('[data-do]')
      if (!e.target.closest('aside') || e.target.closest('a')) document.body.classList.remove('open')
      if (!target) return
      const [cmd, arg] = target.dataset.do.split(':')
      if (cmd === 'suite') return launcher()
      if (cmd === 'find') return find()
      if (cmd === 'theme') {
        light = !light
        localStorage.theme = light ? 'light' : 'dark'
        return apply()
      }
      if (cmd === 'motion') {
        motion = !motion
        localStorage.motion = motion ? 'yes' : 'no'
        apply()
        document
          .querySelectorAll('svg')
          .forEach((el) => (motion ? el.unpauseAnimations?.() : el.pauseAnimations?.()))
        return toast(motion ? '已开启动效' : '已关闭动效')
      }
      if (cmd === 'full')
        return document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
      if (cmd === 'menu') return document.body.classList.add('open')
      if (cmd === 'reload') return location.reload()
      if (cmd === 'close') return close()
      if (cmd === 'help') return modal('使用指南', stack(...cfg.help.map((h) => hint(h))))
      if (cmd === 'go') return go(arg)
      target.disabled = true
      try {
        await cfg.action(cmd, arg)
      } finally {
        target.disabled = false
      }
    }),
  )
  const render = guard(cfg.render)
  window.addEventListener('hashchange', () => {
    close()
    scrollTo(0, 0)
    render()
  })
  return render()
}
