import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig(({ isPreview }) => ({
  // The Python server and Vite preview both serve the viewer directory.
  // Production builds emit only the React UI inside ui-assets.
  root: isPreview ? fileURLToPath(new URL('..', import.meta.url)) : undefined,
  resolve: { alias: { '@': fileURLToPath(new URL('./ui', import.meta.url)) } },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  esbuild: { jsx: 'automatic' },
  build: {
    target: 'es2022', minify: 'esbuild',
    outDir: isPreview ? 'web_viewer' : 'ui-assets', emptyOutDir: !isPreview,
    lib: { entry: 'ui/entry.tsx', formats: ['es'], fileName: () => 'ui.js', cssFileName: 'ui' },
    rollupOptions: { onwarn(warning, warn) { if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning); }, output: { chunkFileNames: '[name]-[hash].js' } },
  },
}));
