import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const nm = (pkg) => path.resolve(__dirname, 'node_modules', pkg);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      react: nm('react'),
      'react-dom': nm('react-dom'),
      'lucide-react': nm('lucide-react'),
      katex: nm('katex'),
      'framer-motion': nm('framer-motion'),
      qrcode: nm('qrcode'),
      jsqr: nm('jsqr'),
      'react-router-dom': nm('react-router-dom')
    },
    dedupe: ['react', 'react-dom', 'lucide-react']
  }
});
