// A compact, local illustration. No telemetry or random benchmark samples are plotted.
const { sin, cos, PI } = Math,
  tau = PI * 2
function line(ctx, points, color, width = 1) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}
function glow(ctx, x, y, r, color) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}
function dot(ctx, x, y, size, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, size, 0, tau)
  ctx.fill()
}
function gradient(ctx, x, y, x2, y2, colors) {
  const g = ctx.createLinearGradient(x, y, x2, y2)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  return g
}
function pulse(c, t) {
  const g = gradient(c, -72, -34, 48, 48, ['#265bf5', '#41caf8', '#66ffde', '#11d3aa'])
  glow(c, 0, 0, 82, '#0acda85a')
  for (let j = 0; j < 46; j++) {
    const u = j / 45,
      pts = []
    for (let k = 0; k <= 130; k++) {
      const a = (tau * k) / 130
      const r = 52 + 11 * sin(a * 3 + u * 3 + t * 0.72) + 6 * cos(a * 2 - u * 5 - t * 0.5)
      pts.push([r * cos(a) + 8 * sin(a * 2 + u * 4 + t), r * sin(a) * 0.97 + 5 * cos(a * 3 - u * 2 + t)])
    }
    c.globalAlpha = 0.24 + 0.32 * Math.pow(cos(u * PI), 6)
    line(c, pts, g, 0.86)
  }
  c.globalAlpha = 1
  const pts = [
    [-38, 0],
    [-19, 0],
    [-13, -7],
    [-7, 7],
    [1, -24],
    [9, 19],
    [16, -5],
    [21, 0],
    [39, 0],
  ]
  c.shadowBlur = 11
  c.shadowColor = '#15efc1'
  line(c, pts, '#ccfff7', 2.3)
  c.shadowBlur = 0
  const x = ((t * 34) % 80) - 40
  glow(c, x, 0, 10, '#65ffe2')
}
function lake(c, t) {
  for (let i = 3; i >= 0; i--) {
    const y = i * 19 - 26 + 4 * sin(t + i * 0.9),
      p = [
        [0, y - 31],
        [60, y - 1],
        [0, y + 29],
        [-60, y - 1],
        [0, y - 31],
      ]
    const stroke = gradient(c, -57, y - 18, 50, y + 20, ['#99fbff', '#35ccff', '#6982ff'])
    const quad = (points, fill) => {
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.closePath()
      c.fillStyle = fill
      c.fill()
      c.strokeStyle = stroke
      c.lineWidth = 0.9
      c.stroke()
    }
    quad(
      [
        [-60, y - 1],
        [0, y + 29],
        [60, y - 1],
        [60, y + 6],
        [0, y + 36],
        [-60, y + 6],
      ],
      gradient(c, -60, 0, 60, 0, ['#2876fe', '#2fcfff', '#2340bd', '#344bdf']),
    )
    quad(p, gradient(c, -14, y - 30, 12, y + 31, ['#334acf', '#1681e4', '#42e5ff']))
    for (let n = 1; n <= 7; n++) {
      const d = n * 7.5
      line(
        c,
        [
          [-60 + d, y - 1 - d / 2],
          [d, y + 29 - d / 2],
        ],
        '#c1f8ff73',
        0.7,
      )
      line(
        c,
        [
          [-d, y + 29 - d / 2],
          [60 - d, y - 1 - d / 2],
        ],
        '#c1f8ff73',
        0.7,
      )
    }
    const k = ((t * 0.5 + i * 0.27) % 1) * 120 - 60
    glow(c, k, y + 29 - Math.abs(k) * 0.5, 10, '#aaffff')
    dot(c, k, y + 29 - Math.abs(k) * 0.5, 1.6, 'white')
  }
  for (let i = 0; i < 13; i++) {
    const x = sin(i * 135) * 33,
      y = -14 - ((t * 19 + i * 13) % 45)
    line(
      c,
      [
        [x, y],
        [x, y + 11],
      ],
      '#a8ecff77',
    )
    dot(c, x, y, 1.2, '#a8ecff')
  }
}
function chaos(c, t) {
  glow(c, 0, 0, 77, '#8a34ffbc')
  for (let i = 0; i < 9; i++) {
    const a = t * 0.24 + (i * PI) / 3 + 0.17 * sin(t + i)
    const orbit = (u) => {
      let x = 66 * cos(u),
        y = (21 + i * 2) * sin(u)
      return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]
    }
    const u = i * 1.57 + t * (1 + i * 0.045)
    const color = i % 2 ? '#77baff' : '#eb85ff'
    line(
      c,
      Array.from({ length: 121 }, (_, k) => orbit((tau * k) / 120)),
      color + '72',
      0.8,
    )
    line(
      c,
      Array.from({ length: 19 }, (_, k) => orbit(u - 0.45 + k * 0.025)),
      color,
      1.7,
    )
    const [x, y] = orbit(u)
    glow(c, x, y, 11, color)
    dot(c, x, y, 2.2, '#fff')
  }
  glow(c, 0, 0, 39 + 3 * sin(t * 3), '#ec87ff')
  c.beginPath()
  for (const p of [
    [6, -25],
    [-15, 4],
    [-3, 4],
    [-7, 24],
    [16, -6],
    [4, -6],
  ])
    c.lineTo(...p)
  c.fillStyle = 'white'
  c.fill()
}
function terrain(c, t) {
  const iso = (x, y, z) => [(x - y) * 7.5, (x + y) * 3.65 + 25 - z]
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const z =
        6 +
        (35 * (1 + cos((i * i + j * j) * 0.15 - t * 1.3))) / 2 +
        (19 * (1 + sin(t + i * 0.7 + j * 0.25))) / 2
      const h = 286 + z * 1.96
      const poly = (points, l) => {
        c.beginPath()
        for (const a of points) c.lineTo(...iso(...a))
        c.closePath()
        c.fillStyle = 'hsl(' + h + ' 93% ' + l + '%)'
        c.fill()
      }
      const k = i + 0.84,
        l = j + 0.84
      poly(
        [
          [i, l, 0],
          [k, l, 0],
          [k, l, z],
          [i, l, z],
        ],
        34 + z * 0.25,
      )
      poly(
        [
          [k, j, 0],
          [k, l, 0],
          [k, l, z],
          [k, j, z],
        ],
        24 + z * 0.13,
      )
      poly(
        [
          [i, j, z],
          [i, l, z],
          [k, l, z],
          [k, j, z],
        ],
        59 + z * 0.24,
      )
    }
}
const painters = { DataDoctor: pulse, LakeHouseLab: lake, ChaosLab: chaos, 'BigData-Playground': terrain }

export function scene(repo, canvas, motion) {
  const c = canvas.getContext('2d')
  const el = canvas.parentElement
  let frame,
    visible = true,
    prev = -Infinity,
    dx = 0,
    dy = 0
  const ratio = Math.min(2, devicePixelRatio)
  function paint(now) {
    const t = motion ? now / 1000 : 1
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = w * ratio
      canvas.height = h * ratio
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, w, h)
    const color = getComputedStyle(el).getPropertyValue('--accent').trim()
    const radius = Math.min(80, w * 0.232)
    c.translate(w - radius - 9 + dx, h * 0.48 + dy)
    c.scale(radius / 80, radius / 80)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    glow(c, 0, 0, 124, color + '38')
    for (let i = 1; i <= 85; i++) {
      const x = -210 + ((i * 171.37 + t * 2) % 310),
        y = 82 * sin(i * 4.6 + t * 0.12)
      dot(c, x, y, i % 5 ? 0.62 : 1.3, color + (i % 4 ? '60' : 'c0'))
    }
    c.save()
    painters[repo](c, t)
    c.restore()
  }
  function animate(now) {
    if (!visible || document.hidden) return
    if (now - prev > 40) {
      paint(now)
      prev = now
    }
    if (motion) frame = requestAnimationFrame(animate)
  }
  function start() {
    cancelAnimationFrame(frame)
    prev = -Infinity
    animate(performance.now())
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    start()
  })
  observer.observe(el)
  const resize = new ResizeObserver(start)
  resize.observe(canvas)
  const move = (e) => {
    const bounds = el.getBoundingClientRect()
    dx = ((e.clientX - bounds.left) / bounds.width - 0.5) * 14
    dy = ((e.clientY - bounds.top) / bounds.height - 0.5) * 12
  }
  const reset = () => {
    dx = dy = 0
  }
  if (motion) {
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
  }
  document.addEventListener('visibilitychange', start)
  start()
  return () => {
    visible = false
    cancelAnimationFrame(frame)
    observer.disconnect()
    resize.disconnect()
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', reset)
    document.removeEventListener('visibilitychange', start)
  }
}
