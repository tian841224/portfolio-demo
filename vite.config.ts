/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // 相對路徑讓 build 結果部署在任何子路徑都能開啟
  base: './',
  plugins: [react(), tailwindcss()],
  // 動畫測試要讀 CSS 原文，vitest 預設會把 CSS 換成空字串
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'], css: { include: [/thumbnails/] } },
})
