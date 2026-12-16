/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // 相對路徑讓 build 結果部署在任何子路徑都能開啟
  base: './',
  build: { rolldownOptions: { input: ['index.html', 'POS-Layouts.html'] } },
  plugins: [react(), tailwindcss()],
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
})
