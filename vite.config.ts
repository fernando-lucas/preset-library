import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function offlineSupport(): Plugin {
  let base = '/'

  return {
    name: 'offline-support',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    generateBundle(_, bundle) {
      const basePath = base.endsWith('/') ? base : `${base}/`
      const files = Object.keys(bundle)
      const precacheUrls = [
        ...new Set([
          basePath,
          `${basePath}favicon.svg`,
          ...files.map(file => `${basePath}${file}`),
        ]),
      ]
      const buildHash = createHash('sha256')

      for (const [file, output] of Object.entries(bundle).sort()) {
        buildHash.update(file)
        buildHash.update(
          'source' in output ? output.source : output.code,
        )
      }

      const cacheName = `preset-library-${buildHash.digest('hex').slice(0, 12)}`
      const appShell = basePath

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `
const CACHE_NAME = ${JSON.stringify(cacheName)}
const APP_SHELL = ${JSON.stringify(appShell)}
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith('preset-library-') && key !== CACHE_NAME)
          .map(key => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', event => {
  const request = event.request

  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedShell = await caches.match(APP_SHELL)
        return cachedShell ?? Response.error()
      }),
    )
    return
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true })
      .then(cached => cached ?? fetch(request)),
  )
})
`,
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    offlineSupport(),
  ],
})