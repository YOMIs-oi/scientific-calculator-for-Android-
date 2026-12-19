import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const port = Number(process.env.PORT || 4173)
const host = process.env.HOST || '127.0.0.1'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
    let file = decodeURIComponent(url.pathname)
    if (file.endsWith('/')) file += 'index.html'
    const full = path.join(root, path.normalize(file).replace(/^([/\\])+/, ''))
    if (!full.startsWith(root)) {
      res.writeHead(403).end('forbidden')
      return
    }
    let target = full
    try {
      const s = await stat(target)
      if (s.isDirectory()) target = path.join(target, 'index.html')
    } catch {
      // SPA fallback
      target = path.join(root, 'index.html')
    }
    const data = await readFile(target)
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Service-Worker-Allowed': '/',
    })
    res.end(data)
  } catch (e) {
    res.writeHead(404).end('not found')
    console.error(e)
  }
})

server.listen(port, host, () => {
  console.log(`fx-999CN CW → http://${host}:${port}`)
})
