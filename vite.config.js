import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    proxy: {
      // 指向舌象客户端（8765），由它再反代到推理后端；这样开发时也走本地舌象接口
      '/api': { target: 'http://127.0.0.1:8765', changeOrigin: true },
      '/healthz': { target: 'http://127.0.0.1:8765', changeOrigin: true }
    }
  },
  test: { environment: 'node', include: ['src/**/*.test.js'] }
})
