import manifest from '../data/dates.json';

/** Dates a page was written and last changed. */
export type Dates = {
  /** Date of the first commit that touched the file. */
  created: Date | null;
  /** Date of the most recent commit that touched the file. */
  updated: Date | null;
};

type Manifest = Record<string, { created: string; updated: string }>;

const entries = manifest as Manifest;

/**
 * Dates for `slug` (the content filename without `.md`), read from the
 * committed `src/data/dates.json` that `scripts/build-dates.ts` generates from
 * git history. A page missing from it -- never committed, or committed without
 * refreshing the manifest -- yields nulls, so the page simply shows no dates.
 */
export function getDates(slug: string): Dates {
  const entry = entries[slug];
  if (!entry) return { created: null, updated: null };
  return { created: new Date(entry.created), updated: new Date(entry.updated) };
}

/** "25 december 2026" — the site is Dutch. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('nl-NL', {
    dateStyle: 'long',
    timeZone: 'Europe/Amsterdam',
  }).format(date);
}
