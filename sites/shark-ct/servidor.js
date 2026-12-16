import { createServer } from 'node:http'
import { readFile, readFileSync } from 'node:fs'
import { extname } from 'node:path'
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
}
const security = Object.fromEntries(
  readFileSync(new URL('./public/_headers', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) =>
      line
        .trim()
        .split(/: (.+)/)
        .slice(0, 2),
    ),
)
const server = createServer((req, res) => {
  const uri = req.url.split('?')[0]
  const file = uri === '/' ? '/index.html' : uri
  const type = mime[extname(file)]
  if (
    !type ||
    !/^\/(?:(?:fonts|images|vendor)\/)?[\w.-]+$/.test(file) ||
    !['GET', 'HEAD'].includes(req.method)
  )
    return res.writeHead(404).end()
  readFile(new URL('./public' + file, import.meta.url), (err, body) => {
    if (err) return res.writeHead(404).end()
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store', ...security })
    res.end(body)
  })
})
server.listen(Number(process.env.PORT || 4197), '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + server.address().port + '/'),
)
