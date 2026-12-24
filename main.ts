// Boost X 1224 — a make.fun boost-posts entry (Node 22, standard library only).
//
// The entry is the posts themselves: four quotes of @makefunai's newest
// posts, all from @wangbigzai, each carrying make.fun and the play code
// makefun-ostrich-ridge-walnut, with each answered make.fun post liked
// from the same account. This program only carries POSTS.json from the
// repository into the grader's output directory so the run completes
// cleanly; nothing it writes is scored. The house reads POSTS.json from
// the repository and each post's reposts, quotes and likes from X.
//
// Grader: node /bot/main.ts, repo read-only at /bot, /output an empty
// writable mount, cwd /. No network, no clock, no files outside this
// repository, no environment secrets. Two runs write the same bytes.

import {
  chmodSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';

const SOURCE_PATH = '/bot/POSTS.json';
const OUTPUT_DIR = '/output';
const OUTPUT_PATH = '/output/POSTS.json';

// A post address is an x.com (or twitter.com) status URL with numeric id.
function isPostAddress(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/.test(value)
  );
}

function isValidPosts(value: unknown): value is { posts: string[] } {
  if (typeof value !== 'object' || value === null) return false;
  const posts = (value as { posts?: unknown }).posts;
  return (
    Array.isArray(posts) &&
    posts.length >= 1 &&
    posts.length <= 4 &&
    posts.every(isPostAddress) &&
    new Set(posts).size === posts.length
  );
}

// Remove one entry inside /output. Directories are emptied bottom-up:
// the directory is made writable first (unlink needs its parent
// writable), then each child is removed, then the directory itself.
// Symlinks are unlinked without following them; plain files are made
// writable before unlinking, since a previous run may have left them
// read-only. /output itself is never removed.
function removeEntry(path: string): void {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) {
    unlinkSync(path);
    return;
  }
  if (stat.isDirectory()) {
    chmodSync(path, 0o700);
    for (const name of readdirSync(path)) {
      removeEntry(path + '/' + name);
    }
    rmdirSync(path);
    return;
  }
  chmodSync(path, 0o600);
  unlinkSync(path);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function readPostsBytes(): Buffer {
  let bytes: Buffer;
  try {
    bytes = readFileSync(SOURCE_PATH);
  } catch (err) {
    fail(`POSTS.json could not be read from ${SOURCE_PATH}: ${(err as Error).message}`);
  }
  return bytes;
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const name of readdirSync(OUTPUT_DIR)) {
    removeEntry(OUTPUT_DIR + '/' + name);
  }

  const bytes = readPostsBytes();

  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString('utf8'));
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }
  if (!isValidPosts(parsed)) {
    fail('POSTS.json must hold {"posts": [...]} with 1 to 4 distinct x.com status URLs');
  }

  // Byte-for-byte copy, so two runs write the same bytes.
  try {
    writeFileSync(OUTPUT_PATH, bytes);
  } catch (err) {
    fail(`POSTS.json could not be written to ${OUTPUT_PATH}: ${(err as Error).message}`);
  }
}

main();
