import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mainDir = path.resolve(__dirname, '../../MathLens(MAIN)');
const mainNm = (pkg) => path.resolve(mainDir, 'node_modules', pkg);
const reqFromMain = createRequire(path.join(mainDir, 'package.json'));

const { defineConfig } = await import(pathToFileURL(reqFromMain.resolve('vite')).href);
const react = (await import(pathToFileURL(reqFromMain.resolve('@vitejs/plugin-react')).href)).default;
const tailwindcss = (await import(pathToFileURL(reqFromMain.resolve('@tailwindcss/vite')).href)).default;

export default defineConfig({
  root: __dirname,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      react: mainNm('react'),
      'react-dom': mainNm('react-dom'),
      'lucide-react': mainNm('lucide-react'),
      katex: mainNm('katex'),
      'framer-motion': mainNm('framer-motion')
    },
    dedupe: ['react', 'react-dom', 'lucide-react']
  },
  server: {
    port: 5174,
    fs: {
      allow: [path.resolve(__dirname, '../..')]
    }
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-rubiklens-next'),
    emptyOutDir: true
  }
});
