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
        `<div class="panel metric">${row(tile(icon, c), title)}<b>${value}<small>${unit}</small></b><small>${note}</small>${spark(data, c, k)}</div>`,
    ),
  )
export const plot = '<div class="chart" id="plot"></div>'
let chart
export function draw(labels, series, unit = '', max, kind = 'line') {
  if (!$('#plot')) return
  chart = echarts.init($('#plot'), null, { renderer: 'svg' })
  chart.setOption({
    color: series.map((s) => s[2]),
    animationDuration: 350,
    textStyle: { fontFamily: 'Segoe UI, Microsoft YaHei, sans-serif', color: '#70819a' },
    legend: {
      left: 0,
      top: 0,
      itemWidth: 9,
      itemHeight: 9,
      icon: 'circle',
      itemGap: 21,
      textStyle: { color: '#65738b' },
    },
    tooltip: { trigger: 'axis', renderMode: 'richText', valueFormatter: (v) => (v == null ? '—' : v + unit) },
    grid: { left: 5, right: 17, bottom: 4, top: 43, containLabel: true },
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
      splitNumber: 4,
      axisLabel: { formatter: '{value}' + unit, fontSize: 11 },
      splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf3' } },
    },
    series: series.map(([name, data, color]) => ({
      name,
      data,
      type: kind,
      smooth: 0.32,
      showSymbol: false,
      lineStyle: { width: 2.5 },
      barMaxWidth: 23,
      itemStyle: { borderRadius: [4, 4, 0, 0] },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: color + '42' },
          { offset: 1, color: color + '02' },
        ]),
      },
    })),
  })
}
window.addEventListener('resize', () => chart?.resize())
export const art = '<img class="art" alt="" src="/art.svg">'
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
  chart?.dispose()
  chart = null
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
    btn('help', ico('circle-help') + ' 使用指南', '', 'bare')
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
  document.body.style.setProperty('--a', cfg.color)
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
    '<div class="foot"><a class="nav-link row bare" target="_blank" rel="noopener" href="https://github.com/q103413/' +
    cfg.repo +
    '">' +
    ico('github') +
    ' GitHub 仓库 ' +
    ico('arrow-up-right') +
    '</a><div class="row profile"><div class="avatar">LC</div><div><b>本地工作区</b><small>Local · v1.0.0</small></div></div></div>'
  icons()
  document.addEventListener(
    'click',
    guard(async (e) => {
      const target = e.target.closest('[data-do]')
      if (!e.target.closest('aside') || e.target.closest('a')) document.body.classList.remove('open')
      if (!target) return
      const [cmd, arg] = target.dataset.do.split(':')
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
