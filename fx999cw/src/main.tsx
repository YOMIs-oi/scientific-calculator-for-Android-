import { render } from 'preact'
import { App } from './app.js'

const root = document.getElementById('root')
if (root) render(<App />, root)

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline support is optional */
    })
  })
}
