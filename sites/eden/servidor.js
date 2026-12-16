import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { headers } from './cabecalhos.js'

const base = fileURLToPath(new URL('.', import.meta.url))
const port = Number(process.env.PORT || 4173)
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
  txt: 'text/plain',
}
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
  const address = server.address().port
  if (!['127.0.0.1:' + address, 'localhost:' + address].includes(req.headers.host))
    return res.writeHead(403).end()
  const file = req.url.split('?')[0].slice(1) || 'index.html'
  try {
    if (file.startsWith('api/')) return res.writeHead(410).end()
    if (file === 'equipe.html') return res.writeHead(302, { Location: '/' }).end()
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    if (!/^(?:(?:fonts|images)\/)?[\w-]+\.(?:html|js|css|svg|woff2|txt|webp)$/.test(file))
      return res.writeHead(404).end()
    const content = await readFile(join(base, 'public', file))
    const ext = file.split('.').pop()
    if (['woff2', 'webp'].includes(ext)) res.setHeader('Cache-Control', 'private, max-age=3600')
    res.writeHead(200, { 'Content-Type': mime[ext] }).end(content)
  } catch (e) {
    if (e.code === 'ENOENT') return res.writeHead(404).end()
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Não foi possível concluir a operação.' }))
  }
})
server.listen(port, '127.0.0.1', () => console.log('Éden em http://127.0.0.1:' + server.address().port))
