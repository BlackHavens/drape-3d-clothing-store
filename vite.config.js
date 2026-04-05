import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-reconciler', 'three']
  },
  optimizeDeps: {
    force: true,
    include: [
      'react',
      'react-dom',
      'react-reconciler',
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'zustand'
    ]
  }
})