import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://dylandutp.github.io',
  base: '/portfolio',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
});
