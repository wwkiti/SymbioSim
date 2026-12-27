import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./ui', import.meta.url)) } },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  esbuild: { jsx: 'automatic' },
  build: {
    target: 'es2022', minify: 'esbuild',
    outDir: 'ui-assets', emptyOutDir: true,
    lib: { entry: 'ui/entry.tsx', formats: ['es'], fileName: () => 'ui.js', cssFileName: 'ui' },
    rollupOptions: { onwarn(warning, warn) { if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning); }, output: { chunkFileNames: '[name]-[hash].js' } },
  },
});
