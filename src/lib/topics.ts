import { getCollection, type CollectionEntry } from 'astro:content';
import { getGitDates } from './dates';

/** A topic page, with the URL it is built to and its written/updated dates. */
export type Topic = CollectionEntry<'pages'> & {
  slug: string;
  url: string;
  created: Date | null;
  updated: Date | null;
};

/** Every topic page except the landing page (`home.md`), sorted by slug.
 * Menu order comes from src/lib/menu.ts, not from the files. */
export async function getTopics(): Promise<Topic[]> {
  const entries = await getCollection('pages');
  return entries
    .filter((entry) => entry.id !== 'home')
    .map((entry) => {
      // Date frontmatter wins; otherwise fall back to the git history of the file.
      const git = getGitDates(entry.filePath ?? '');
      console.debug('[dbg]', JSON.stringify({ id: entry.id, filePath: entry.filePath, git }));
      const created = entry.data.date ?? git.created;
      return {
        ...entry,
        slug: entry.id,
        url: `/${entry.id}.html`,
        created,
        updated: entry.data.updated ?? git.updated ?? created,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}
