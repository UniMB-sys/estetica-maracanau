import fs from 'fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: fs.realpathSync(process.cwd()),
  plugins: [react(), tailwindcss()],
});
