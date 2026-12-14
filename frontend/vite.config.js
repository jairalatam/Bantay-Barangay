import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        records: path.resolve(import.meta.dirname, 'records.html'),
        'add-rep': path.resolve(import.meta.dirname, 'add-rep.html'),
        'rep-details': path.resolve(import.meta.dirname, 'rep-details.html'),
        status: path.resolve(import.meta.dirname, 'status.html'),
      }
    }
  }
})

