import { defineConfig } from 'vite'
import { notices } from './scripts/notices.mjs'

export default defineConfig({
  // Serve the same files from a domain root or a GitHub Pages project path.
  base: './',
  assetsInclude: ['**/*.glb'],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core')) return 'three-core'
          if (id.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
  plugins: [
    {
      name: 'web-release',
      apply: 'build',
      transformIndexHtml(html) {
        return html.replace(/<script id="offline">.*?<\/script>/, '')
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'THIRD-PARTY-NOTICES.txt', source: notices })
      },
    },
  ],
})
