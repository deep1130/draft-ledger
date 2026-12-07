import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function inlineCssPlugin(): Plugin {
  return {
    name: 'inline-css',
    enforce: 'post',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html
      let nextHtml = html
      const styles: string[] = []
      for (const [fileName, chunk] of Object.entries(ctx.bundle)) {
        if (chunk.type === 'asset' && fileName.endsWith('.css') && typeof chunk.source === 'string') {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const linkRegex = new RegExp(`\\s*<link[^>]+href="[^"]*${escaped}"[^>]*>`, 'g')
          if (linkRegex.test(nextHtml)) {
            nextHtml = nextHtml.replace(linkRegex, '')
            styles.push(`<style>${chunk.source}</style>`)
          }
        }
      }
      if (styles.length > 0) {
        const styleBlock = styles.join('')
        if (nextHtml.includes('<script type="module"')) {
          nextHtml = nextHtml.replace('<script type="module"', () => `${styleBlock}\n    <script type="module"`)
        } else {
          nextHtml = nextHtml.replace('</head>', () => `${styleBlock}\n  </head>`)
        }
      }
      nextHtml = nextHtml.replace(
        /<script type="module" crossorigin src="([^"]+)"><\/script>/,
        '<script type="module" crossorigin src="$1" onload="try{sessionStorage.removeItem(\'__ag_r\')}catch{}" onerror="try{if(!sessionStorage.getItem(\'__ag_r\')){sessionStorage.setItem(\'__ag_r\',\'1\');location.reload()}}catch{}"></script>',
      )
      return nextHtml
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS === 'true' ? '/draft-ledger/' : '/',
  plugins: [react(), inlineCssPlugin()],
})
