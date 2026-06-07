import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Required so that React Router handles deep URLs on page refresh
    // without getting a 404 from the dev server
    historyApiFallback: true,
  },
})
