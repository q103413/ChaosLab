import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { api, port } from './engine.js'

const require = createRequire(import.meta.url)
const assets = {
  '/chart.js': require.resolve('echarts/dist/echarts.min.js'),
  '/icons.js': require.resolve('lucide/dist/umd/lucide.min.js'),
}
const server = http.createServer(async (req, res) => {
  const send = (code, body, type = 'application/json') => {
    res.writeHead(code, {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
    })
    res.end(body)
  }
  try {
    const url = req.url.split('?')[0]
    if (!['127.0.0.1', 'localhost'].includes(req.headers.host?.split(':')[0])) return send(403, '{}')
    if (url.startsWith('/api/')) {
      if (
        req.method !== 'POST' ||
        req.headers['content-type'] !== 'application/json' ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
      )
        return send(403, '{}')
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 1200000) throw Error('输入过大')
      }
      const data = await api(url.slice(5), JSON.parse(raw))
      return send(200, JSON.stringify(data))
    }
    const file = url === '/' ? '/index.html' : url
    if (!/^\/[a-z0-9-]+\.(html|js|css|svg)$/.test(file)) return send(404, '{}')
    const data = await readFile(assets[file] || 'public' + file)
    send(
      200,
      data,
      { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' }[
        file.split('.').pop()
      ],
    )
  } catch (e) {
    send(400, JSON.stringify({ error: e.code === 'ENOENT' ? '文件不存在' : e.message }))
  }
})
server.listen(Number(process.env.PORT || port), '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + server.address().port),
)
