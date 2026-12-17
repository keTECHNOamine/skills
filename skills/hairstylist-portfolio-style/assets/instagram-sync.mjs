// Fetches the newest Instagram posts, saves local copies of the images and
// writes public/data/instagram.json for the site to read.
// Run by .github/workflows/instagram-sync.yml. Needs Node 18+ (built-in fetch).
// The token comes from the IG_ACCESS_TOKEN environment variable and is never logged.

import { mkdir, readdir, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const LIMIT = 12;
const IMAGE_DIR = 'public/instagram';
const DATA_FILE = 'public/data/instagram.json';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';

const token = process.env.IG_ACCESS_TOKEN;
if (!token) {
  console.error('IG_ACCESS_TOKEN is not set. Add it as a repository secret.');
  process.exit(1);
}

const url = new URL('https://graph.instagram.com/me/media');
url.searchParams.set('fields', FIELDS);
url.searchParams.set('limit', String(LIMIT));
url.searchParams.set('access_token', token);

const res = await fetch(url);
const body = await res.json().catch(() => ({}));
if (!res.ok || body.error) {
  const e = body.error || {};
  console.error(`Instagram API error ${res.status}: ${e.message || 'unknown'} (code ${e.code ?? '?'})`);
  process.exit(1);
}

await mkdir(IMAGE_DIR, { recursive: true });
await mkdir(path.dirname(DATA_FILE), { recursive: true });

const exists = (p) => access(p).then(() => true, () => false);
const posts = [];

for (const item of (body.data || []).slice(0, LIMIT)) {
  // Videos use their cover image; carousels use their first image.
  const src = item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url;
  if (!src) continue;
  const file = `${item.id}.jpg`;
  const dest = path.join(IMAGE_DIR, file);
  if (!(await exists(dest))) {
    const img = await fetch(src);
    if (!img.ok) {
      console.warn(`Skipped post ${item.id}: image download failed (${img.status})`);
      continue;
    }
    await writeFile(dest, Buffer.from(await img.arrayBuffer()));
  }
  posts.push({
    id: item.id,
    caption: item.caption ?? '',
    mediaType: item.media_type,
    imageUrl: `/instagram/${file}`,
    permalink: item.permalink,
    timestamp: item.timestamp,
  });
}

if (posts.length === 0) {
  // Keep the current file rather than emptying the gallery.
  console.warn('No posts returned; leaving instagram.json unchanged.');
  process.exit(0);
}

// Remove images of posts that dropped out of the newest 12.
const keep = new Set(posts.map((p) => p.imageUrl.split('/').pop()));
for (const f of await readdir(IMAGE_DIR)) {
  if (f.endsWith('.jpg') && !keep.has(f)) await rm(path.join(IMAGE_DIR, f));
}

await writeFile(DATA_FILE, JSON.stringify(posts, null, 2) + '\n');
console.log(`Saved ${posts.length} posts.`);
