import { mkdirSync, copyFileSync, cpSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const nm = path.join(root, 'node_modules')
const dist = path.join(root, 'dist')

const ensure = (p) => mkdirSync(p, { recursive: true })
const copy = (from, to) => {
  ensure(path.dirname(to))
  copyFileSync(from, to)
}

ensure(path.join(dist, 'js'))
ensure(path.join(dist, 'css'))
ensure(path.join(dist, 'vendor'))
ensure(path.join(dist, 'icons'))

copy(path.join(nm, 'preact/dist/preact.module.js'), path.join(dist, 'vendor/preact.module.js'))
copy(path.join(nm, 'preact/hooks/dist/hooks.module.js'), path.join(dist, 'vendor/hooks.module.js'))
copy(path.join(nm, 'preact/jsx-runtime/dist/jsxRuntime.module.js'), path.join(dist, 'vendor/jsx-runtime.module.js'))
copy(path.join(nm, 'katex/dist/katex.mjs'), path.join(dist, 'vendor/katex.mjs'))
copy(path.join(nm, 'katex/dist/katex.min.css'), path.join(dist, 'vendor/katex.min.css'))
copy(path.join(nm, 'decimal.js/decimal.mjs'), path.join(dist, 'vendor/decimal.mjs'))
cpSync(path.join(nm, 'katex/dist/fonts'), path.join(dist, 'vendor/fonts'), { recursive: true })

copy(path.join(root, 'index.html'), path.join(dist, 'index.html'))
copy(path.join(root, 'src/styles.css'), path.join(dist, 'css/styles.css'))
copy(path.join(root, 'manifest.webmanifest'), path.join(dist, 'manifest.webmanifest'))
copy(path.join(root, 'sw.js'), path.join(dist, 'sw.js'))
if (path.resolve(path.join(root, 'public/icons')) !== path.resolve(path.join(dist, 'icons'))) {
  cpSync(path.join(root, 'public/icons'), path.join(dist, 'icons'), { recursive: true })
}

console.log('vendor + shell copied to dist/')
