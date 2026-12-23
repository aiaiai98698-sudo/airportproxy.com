import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const buildTarget = process.env.BUILD_TARGET || 'preview';
const outDir = buildTarget === 'release' ? './artifacts/release' : './artifacts/preview';

export default defineConfig({
  site: 'https://airportproxy.com',
  output: 'static',
  outDir,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [mdx()],
  vite: {
    build: {
      sourcemap: false,
    },
  },
});
