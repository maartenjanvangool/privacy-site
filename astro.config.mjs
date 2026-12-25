import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://privacy.maartenjan.dev',
  output: 'static',
  outDir: './out',
  build: {
    // Emit /<slug>.html, matching the URL style of maartenjan.dev.
    format: 'file',
  },
  markdown: {
    shikiConfig: {
      // Dual themes so code blocks recolor with light/dark mode.
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
    },
  },
});
