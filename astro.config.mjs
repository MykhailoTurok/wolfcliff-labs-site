import { defineConfig } from 'astro/config';

// Two settings survive the move to a custom domain:
//   now:   SITE_URL=https://mykhailoturok.github.io BASE_PATH=/wolfcliff-labs-site/
//   later: SITE_URL=https://<domain>                BASE_PATH=/
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://mykhailoturok.github.io',
  base: process.env.BASE_PATH ?? '/wolfcliff-labs-site/',
  outDir: process.env.OUT_DIR ?? './dist',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: {
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
});
