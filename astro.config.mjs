import { defineConfig } from 'astro/config';
import { refreshDates } from './scripts/build-dates.ts';

/**
 * Page dates come from git, and the deployed builder has no history to read --
 * so they are captured into the committed `src/data/dates.json` here, at the
 * start of every build, and the pages only read that file. `refreshDates()`
 * no-ops where the history is unusable, which is what makes it safe to run on
 * the deploy build too: that one keeps the committed manifest.
 */
const gitDates = {
  name: 'git-dates',
  hooks: {
    'astro:build:start': ({ logger }) => {
      const { pages, skipped } = refreshDates();
      logger.info(
        skipped === null
          ? `page dates: ${pages} page(s) refreshed`
          : `page dates: ${skipped} -- using the committed manifest`,
      );
    },
  },
};

export default defineConfig({
  site: 'https://privacy.maartenjan.dev',
  output: 'static',
  integrations: [gitDates],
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
