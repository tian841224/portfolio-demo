/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 保留既有 CSS 字族名稱，其餘分片、字重和 unicode-range 交由 Fontsource 管理。
const siteFonts = /\/@fontsource-variable\/(?:inter|noto-sans-tc)\//

export default defineConfig({
  // 相對路徑讓 build 結果部署在任何子路徑都能開啟
  base: './',
  build: {
    rolldownOptions: { input: ['index.html', 'POS-Layouts.html'] },
    assetsInlineLimit(file) {
      if (siteFonts.test(file)) return false
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'fontsource-family-names',
      enforce: 'pre',
      transform(css, id) {
        if (siteFonts.test(id) && id.endsWith('/index.css')) {
          return css.replace(/(font-family:\s*['"](?:Noto Sans TC|Inter)) Variable/g, '$1')
        }
      },
    },
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
})
