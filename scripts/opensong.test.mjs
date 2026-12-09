// Run: node --test scripts/opensong.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { parseLyrics, parseSong, presentationOrder, transposeChord, sectionLabel, lineText } from '../js/opensong.js';

test('chords land on the column they sit above', () => {
  const { sections } = parseLyrics('[V1]\n.G.       Em.\n I wanna love you');
  const [line] = sections[0].slides[0];
  assert.deepEqual(line.segments.map((s) => s.chord), ['G', 'Em']);
  assert.equal(line.segments[1].text, 'ove you');
  assert.equal(lineText(line), 'I wanna love you');
});

test('a song with no lyrics yet still parses', () => {
  const song = parseSong('<song><title>Empty</title></song>');
  assert.equal(song.sections.length, 0);
});

test('every section tag becomes its own section', () => {
  const { sections } = parseLyrics('[V1]\n a\n[C1]\n b\n[C2]\n c\n[B]\n d');
  assert.deepEqual(sections.map((s) => s.label), ['Verse 1', 'Chorus 1', 'Chorus 2', 'Bridge']);
});

test('|| starts a new slide inside a section', () => {
  const { sections } = parseLyrics('[V1]\n one ||\n two');
  assert.equal(sections[0].slides.length, 2);
});

test('chord-only lines, comments and Tono/Ritmo lines', () => {
  const { sections, info } = parseLyrics('. Tono:   G Ritmo: 4/4\n[V1]\n;comment\n. Am. Bm.\n \n a');
  assert.deepEqual(info, ['Tono: G Ritmo: 4/4']);
  assert.equal(sections[0].slides[0][0].type, 'chords');
  assert.equal(sections[0].slides[0].length, 3);
});

test('presentation order is used when present', () => {
  const song = { presentation: 'V1 C V2 C', sections: ['V1', 'C', 'V2'].map((id) => ({ id })) };
  assert.deepEqual(presentationOrder(song).map((s) => s.id), ['V1', 'C', 'V2', 'C']);
});

test('transpose', () => {
  assert.equal(transposeChord('G', 2), 'A');
  assert.equal(transposeChord('Em7', 1), 'Fm7');
  assert.equal(transposeChord('D/F#', 2), 'E/G#');
  assert.equal(transposeChord('C', -2, true), 'Bb');
  assert.equal(sectionLabel('C'), 'Chorus');
});

// A song may still be empty (title only, lyrics to come), so this only
// checks that every file is an OpenSong song the parser can read.
test('every file in songs/ parses', async () => {
  const dirs = await readdir(new URL('../songs/', import.meta.url), { recursive: true, withFileTypes: true });
  const files = dirs.filter((d) => d.isFile() && !d.name.startsWith('.'));
  assert.ok(files.length > 0);
  for (const f of files) {
    const song = parseSong(await readFile(`${f.parentPath}/${f.name}`, 'utf8'));
    assert.ok(song.title, `${f.name} has a title`);
  }
});
