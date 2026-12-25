/**
 * Regenerates `src/data/dates.json`: for every page in `content/pages/`, the
 * author date of the first commit that touched the file and the committer date
 * of the last one.
 *
 * The manifest is committed and the site build only ever reads it, because the
 * deployed builder has no usable history — no `git`, no `.git`, or a depth-1
 * clone. So the dates are captured where history exists and travel to the
 * deploy as a file. `refreshDates()` leaves the committed file untouched when
 * the history is unusable, which is what makes it safe to run from every build.
 *
 * Run from the `astro:build:start` hook in `astro.config.mjs`, or by hand with
 * `deno task dates` (also the way to refresh during `deno task dev`).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** ISO 8601 strings exactly as `git log` emitted them. */
export type PageDates = { created: string; updated: string };

/** Slug (the filename without `.md`) to its dates. */
export type Manifest = Record<string, PageDates>;

export type RefreshResult = {
  /** Pages with an entry in the manifest. */
  pages: number;
  /** Why the manifest was left as committed, or null when it was rewritten. */
  skipped: string | null;
};

const repoRoot = new URL('..', import.meta.url);
const contentDir = new URL('content/pages/', repoRoot);
const manifestFile = new URL('src/data/dates.json', repoRoot);
const cwd = fileURLToPath(repoRoot);

function git(args: string[]): string {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
}

/**
 * Why git cannot be trusted here, or null when it can. A depth-1 clone has a
 * single commit, so every page would report the clone date — worse than the
 * committed manifest it would overwrite.
 */
function unusableHistory(): string | null {
  try {
    git(['rev-parse', '--is-inside-work-tree']);
    return Number(git(['rev-list', '--count', 'HEAD'])) < 2
      ? 'only one commit (shallow clone?)'
      : null;
  } catch {
    return 'no git history here';
  }
}

/** First/last commit touching `relPath`, or null for an untracked file. */
function gitDates(relPath: string): PageDates | null {
  let out: string;
  try {
    out = git(['log', '--follow', '--format=%aI\t%cI', '--', relPath]);
  } catch {
    return null;
  }
  if (out === '') return null;
  const lines = out.split('\n');
  // `git log` is newest-first: the author date of the oldest commit is when the
  // file was written, the committer date of the newest is when it last landed.
  const [, oldestAuthor] = lines[lines.length - 1].split('\t');
  const [newestAuthor, newestCommitter] = lines[0].split('\t');
  return { created: oldestAuthor, updated: newestCommitter || newestAuthor };
}

export function refreshDates(): RefreshResult {
  const skipped = unusableHistory();
  if (skipped !== null) return { pages: 0, skipped };

  const manifest: Manifest = {};
  for (const file of readdirSync(contentDir).sort()) {
    if (!file.endsWith('.md')) continue;
    const dates = gitDates(`content/pages/${file}`);
    if (dates) manifest[file.slice(0, -'.md'.length)] = dates;
  }

  // Insertion order is the sorted filename order and nothing time-dependent is
  // written, so an unchanged tree rewrites byte-identical JSON and a build never
  // dirties the working tree.
  mkdirSync(fileURLToPath(new URL('src/data/', repoRoot)), { recursive: true });
  writeFileSync(fileURLToPath(manifestFile), `${JSON.stringify(manifest, null, 2)}\n`);
  return { pages: Object.keys(manifest).length, skipped: null };
}

if (import.meta.main) {
  const { pages, skipped } = refreshDates();
  console.log(
    skipped === null
      ? `page dates: wrote ${pages} page(s) to src/data/dates.json`
      : `page dates: ${skipped} -- keeping the committed src/data/dates.json`,
  );
}
