// Builds songs.json, the list of songs the home page shows.
// Run: node scripts/build-index.mjs   (a GitHub Action runs it on every push)
// Every file under songs/ that is an OpenSong song is included, whatever its
// extension (.xml, .xlm, or none, as OpenSong saves them).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSongXml } from '../js/opensong.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const songsDir = join(root, 'songs');

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const songs = [];
const skipped = [];
const empty = [];
for await (const file of walk(songsDir)) {
  const path = relative(root, file).split(sep).join('/');
  let meta;
  try {
    meta = readSongXml(await readFile(file, 'utf8'));
  } catch {
    skipped.push(path);
    continue;
  }
  if (!meta.lyrics.trim()) empty.push(path);
  const folder = path.split('/').slice(1, -1).join('/');
  songs.push({
    path,
    folder,
    title: meta.title || basename(path).replace(/\.[^.]+$/, ''),
    author: meta.author,
    key: meta.key,
  });
}

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
songs.sort((a, b) => collator.compare(a.folder, b.folder) || collator.compare(a.title, b.title));

await writeFile(join(root, 'songs.json'), JSON.stringify(songs, null, 2) + '\n');
console.log(`songs.json: ${songs.length} songs`);
if (empty.length) console.log(`::warning::Songs with no lyrics yet: ${empty.join(', ')}`);
if (skipped.length) console.log(`Skipped (not OpenSong songs): ${skipped.join(', ')}`);
