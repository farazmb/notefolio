// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://notefolio.online',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
