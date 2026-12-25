import { execFileSync } from 'node:child_process';

/** Dates derived from git history at build time. */
export type Dates = {
  /** Date of the first commit that touched the file. */
  created: Date | null;
  /** Date of the most recent commit that touched the file. */
  updated: Date | null;
};

const cache = new Map<string, Dates>();

/**
 * First and last commit touching `relPath` (relative to the repo root), read
 * from git while building — the content files carry no date frontmatter.
 * An untracked file, a missing `git`, or a build outside a checkout all yield
 * nulls, so the site still builds.
 */
export function getGitDates(relPath: string): Dates {
  const cached = cache.get(relPath);
  if (cached) return cached;

  const dates: Dates = { created: null, updated: null };
  try {
    const out = execFileSync('git', ['log', '--follow', '--format=%aI\t%cI', '--', relPath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const lines = out === '' ? [] : out.split('\n');
    if (lines.length > 0) {
      // `git log` is newest-first: author date of the oldest commit is when the
      // file was written, committer date of the newest is when it last landed.
      const [, oldestAuthor] = lines[lines.length - 1].split('\t');
      const [newestAuthor, newestCommitter] = lines[0].split('\t');
      dates.created = new Date(oldestAuthor);
      dates.updated = new Date(newestCommitter || newestAuthor);
    }
  } catch {
    // No git available (or not a repository) — leave the dates empty.
  }

  cache.set(relPath, dates);
  return dates;
}

/** "25 december 2026" — the site is Dutch. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('nl-NL', {
    dateStyle: 'long',
    timeZone: 'Europe/Amsterdam',
  }).format(date);
}
