import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Resolve /managed/* imports to the compiled contract directory
    {
      name: 'midnight-contract-resolver',
      resolveId(id) {
        if (id.startsWith('/managed/')) {
          return path.resolve(__dirname, '..', 'contract', 'managed', id.slice('/managed/'.length))
        }
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
    hmr: { overlay: false },
    // Allow serving files from the compiled contract directory
    fs: { allow: ['..'] },
    proxy: {
      '/proof-server': {
        target: 'http://localhost:6300',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/proof-server/, ''),
      },
      '/indexer': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/indexer/, ''),
      },
    },
  },
  resolve: {
    // No manual React aliases needed — let Node module resolution handle it
  },
  optimizeDeps: {
    // Midnight SDK packages use dynamic import() at runtime — exclude from pre-bundling
    // to avoid version-mismatch errors (constructorContext etc.)
    exclude: [
      '@midnight-ntwrk/midnight-js-contracts',
      '@midnight-ntwrk/midnight-js-network-id',
      '@midnight-ntwrk/midnight-js-types',
      '@midnight-ntwrk/midnight-js-indexer-public-data-provider',
      '@midnight-ntwrk/midnight-js-http-client-proof-provider',
      '@midnight-ntwrk/midnight-js-fetch-zk-config-provider',
      '@midnight-ntwrk/midnight-js-level-private-state-provider',
      '@midnight-ntwrk/compact-runtime',
    ],
  },
  build: {
    commonjsOptions: {
      include: [/midnight-ntwrk/, /compact-runtime/, /node_modules/],
    },
  },
})

