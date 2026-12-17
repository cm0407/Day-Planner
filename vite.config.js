import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' makes the built files use relative paths, so the site works
// both locally and at https://cm0407.github.io/day-planner/ on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
})
