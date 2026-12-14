import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        records: path.resolve(__dirname, 'records.html'),
        'add-rep': path.resolve(__dirname, 'add-rep.html'),
        'rep-details': path.resolve(__dirname, 'rep-details.html'),
        status: path.resolve(__dirname, 'status.html'),
      }
    }
  }
})
