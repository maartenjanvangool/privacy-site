import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * One Markdown file per topic in /content/pages. The filename is the slug
 * (and the URL), `group`/`order` are unused by the menu (see src/lib/menu.ts)
 * and `difficulty` labels how much work the topic is.
 */
const pages = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: new URL('../content/pages/', import.meta.url),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    difficulty: z
      .enum(['makkelijk', 'beetje moeilijk', 'veel werk', 'heel moeilijk'])
      .optional(),
    // Optional overrides for the dates taken from git history (YYYY-MM-DD).
    date: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { pages };
