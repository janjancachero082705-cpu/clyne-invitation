import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' so images/music load at a site root (Netlify) and in a subfolder (GitHub Pages)
export default defineConfig({ base: './', plugins: [react()] })