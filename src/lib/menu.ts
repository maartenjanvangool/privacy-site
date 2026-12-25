import { getTopics, type Topic } from './topics';

export type MenuGroup = {
  /** Group heading in the sidebar menu. */
  title: string;
  topics: Topic[];
};

/**
 * Menu structure: group heading + the slugs of `content/pages/*.md` in it,
 * in menu order. Content lives in the Markdown files; this file only groups.
 */
export const menuStructure: { title: string; slugs: string[] }[] = [
  { title: 'Basis', slugs: ['uitgangspunten', 'andere-bronnen'] },
  {
    title: 'Apparaten',
    slugs: ['apparaten', 'domotica'],
  },
  {
    title: 'Dagelijks gebruik',
    slugs: ['browsen', 'nieuws-lezen', 'apps-telefoon-tablet', 'ai-tools', 'office'],
  },
  {
    title: 'Wachtwoorden & backups',
    slugs: ['wachtwoorden-en-tweefactor', 'backups-en-bestanden'],
  },
  {
    title: 'De grotere stappen',
    slugs: ['nieuw-e-mailadres', 'linux', 'googlevrij-android', 'home-server'],
  },
];

/**
 * The menu with every slug resolved to its page, plus the topics that are not
 * in `menuStructure` (appended under "Overig" so a new file is never invisible).
 */
export async function getMenu(): Promise<MenuGroup[]> {
  const topics = (await getTopics()) as Topic[];
  const bySlug = new Map(topics.map((topic) => [topic.slug, topic]));

  const groups: MenuGroup[] = menuStructure.map(({ title, slugs }) => ({
    title,
    topics: slugs.map((slug) => bySlug.get(slug)).filter(Boolean) as Topic[],
  }));

  const grouped = new Set(menuStructure.flatMap(({ slugs }) => slugs));
  const rest = topics.filter((topic) => !grouped.has(topic.slug));
  if (rest.length > 0) groups.push({ title: 'Overig', topics: rest });

  return groups.filter((group) => group.topics.length > 0);
}

/** Menu order flattened — used for the previous/next links on a page. */
export async function getMenuOrder(): Promise<Topic[]> {
  return (await getMenu()).flatMap((group) => group.topics);
}

/** Previous and next topic in menu order (null at the ends). */
export async function getNeighbors(slug: string): Promise<{
  prev: Topic | null;
  next: Topic | null;
}> {
  const order = await getMenuOrder();
  const index = order.findIndex((topic) => topic.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: order[index - 1] ?? null,
    next: order[index + 1] ?? null,
  };
}
