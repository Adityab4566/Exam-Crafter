import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  server: {
    port: 8000,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: './index.html',
        generate: './generate.html',
        'my-papers': './my-papers.html',
        contact: './contact.html'
      }
    }
  },
  publicDir: 'assets'
})