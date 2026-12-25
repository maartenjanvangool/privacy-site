import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://privacy.maartenjan.dev',
  output: 'static',
  // No outDir override: the output stays in Astro's default `dist/`, which is the
  // directory Deno Deploy's "astro" preset serves as static files (see deno.json).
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
