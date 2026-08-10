import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = new URL(env.COMFY_PROXY_TARGET || 'http://127.0.0.1:8188')
  const proxyAuth = proxyTarget.username
    ? `${decodeURIComponent(proxyTarget.username)}:${decodeURIComponent(proxyTarget.password)}`
    : undefined
  proxyTarget.username = ''
  proxyTarget.password = ''
  const comfyProxy = {
    target: proxyTarget.origin,
    changeOrigin: true,
    secure: true,
    auth: proxyAuth,
    rewrite: (requestPath: string) => requestPath.replace(/^\/comfy-api/, ''),
  }

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react()],
    resolve: {
      alias: {
        '@': `${import.meta.dirname}/src`,
      },
    },
    server: {
      host: '127.0.0.1',
      port: 4173,
      proxy: {
        '/comfy-api': comfyProxy,
      },
    },
    preview: {
      host: '127.0.0.1',
      port: 4174,
      proxy: { '/comfy-api': comfyProxy },
    },
  }
})
