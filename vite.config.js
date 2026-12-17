import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CSS Modules работают «из коробки» для файлов *.module.css
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
