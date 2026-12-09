// OpenSong song parser, renderer helpers and chord transposer.
// Pure functions with no DOM dependency, so the same file runs in the
// browser and in Node (scripts/build-index.mjs and scripts/test.mjs).

const SECTION_NAMES = {
  V: 'Verse', C: 'Chorus', B: 'Bridge', P: 'Pre-chorus', T: 'Tag',
  I: 'Intro', O: 'Outro', E: 'Ending', S: 'Solo', N: 'Note',
};

/** "V1" -> "Verse 1", "C" -> "Chorus", "C2" -> "Chorus 2", "Coro" -> "Coro" */
export function sectionLabel(id) {
  const m = /^([A-Za-z])(\d*)([a-z]?)$/.exec(id);
  if (m && SECTION_NAMES[m[1].toUpperCase()]) {
    return [SECTION_NAMES[m[1].toUpperCase()], m[2], m[3]].filter(Boolean).join(' ');
  }
  return id;
}

/** Read the fields we use out of an OpenSong XML string (works without a DOM). */
export function readSongXml(xml) {
  if (!/<song[\s>]/.test(xml)) throw new Error('This file is not an OpenSong song (no <song> tag).');
  const field = (name) => {
    const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(xml);
    return m ? decodeEntities(m[1]) : '';
  };
  return {
    title: field('title').trim(),
    author: field('author').trim(),
    key: field('key').trim(),
    capo: field('capo').trim(),
    tempo: field('tempo').trim(),
    timeSig: field('time_sig').trim(),
    presentation: field('presentation').trim(),
    lyrics: field('lyrics'),
  };
}

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

/** Chord tokens with their column. Dots are separators ("G.  Em." -> G, Em). */
function parseChordLine(text) {
  return [...text.matchAll(/[^\s.]+/g)].map((m) => ({ col: m.index, chord: m[0] }));
}

/** Split a lyric line at the chord columns so each chord sits on its syllable. */
function buildSegments(chords, lyric) {
  const segs = [];
  if (!chords.length) return [{ chord: '', text: lyric }];
  if (chords[0].col > 0) segs.push({ chord: '', text: lyric.slice(0, chords[0].col) });
  chords.forEach((c, i) => {
    const end = i + 1 < chords.length ? chords[i + 1].col : lyric.length;
    segs.push({ chord: c.chord, text: lyric.slice(c.col, Math.max(c.col, end)) });
  });
  return segs.map((s) => ({ chord: s.chord, text: cleanLyric(s.text) }));
}

/** OpenSong uses "_" to stretch syllables under chords; collapse spaces for display. */
function cleanLyric(t) {
  return t.replace(/_/g, '').replace(/\s+/g, ' ');
}

const INFO_RE = /\b(tono|ritmo|tempo|key|capo|compás|compas)\b\s*:/i;

/**
 * Parse OpenSong lyrics into sections. Each section has one or more slides
 * ("||" in a lyric line starts a new slide), and each slide is a list of lines:
 *   { type: 'pair', segments: [{chord, text}] }  chords over lyrics
 *   { type: 'chords', chords: [{col, chord}] }  chord-only line (intro, riff)
 *   { type: 'blank' }
 */
export function parseLyrics(lyrics, title = '') {
  const lines = lyrics.replace(/\r\n?/g, '\n').split('\n');
  const sections = [];
  const info = [];
  let section = null;

  const newSection = (id) => {
    section = { id, label: id ? sectionLabel(id) : '', slides: [[]] };
    sections.push(section);
  };
  const push = (line) => {
    if (!section) newSection('');
    section.slides[section.slides.length - 1].push(line);
  };
  const lyricText = (raw) => (raw[0] === ' ' ? raw.slice(1) : raw);

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const tag = /^\[([^\]]+)\]\s*$/.exec(raw);
    if (tag) { newSection(tag[1].trim()); continue; }
    if (raw.startsWith(';')) continue; // OpenSong comment

    if (raw.startsWith('.')) {
      const chordText = raw.slice(1);
      if (INFO_RE.test(chordText)) { info.push(chordText.replace(/\s+/g, ' ').trim()); continue; }
      const chords = parseChordLine(chordText);
      if (!chords.length) continue;
      const next = lines[i + 1];
      const nextIsLyric = next !== undefined && next.trim() !== '' && !/^[.\[;]/.test(next);
      if (nextIsLyric) {
        i++;
        pushLyric(lyricText(next), chords);
      } else {
        push({ type: 'chords', chords });
      }
      continue;
    }

    if (raw.trim() === '') { push({ type: 'blank' }); continue; }
    pushLyric(lyricText(raw), []);
  }

  function pushLyric(text, chords) {
    // "||" = new slide, "|" = soft break. Keep chord columns valid by blanking the bars.
    const parts = text.split('||');
    parts.forEach((part, idx) => {
      if (idx > 0) {
        if (!section) newSection('');
        section.slides.push([]);
      }
      const offset = parts.slice(0, idx).reduce((n, p) => n + p.length + 2, 0);
      const own = chords
        .filter((c) => c.col >= offset && (idx === parts.length - 1 || c.col < offset + part.length))
        .map((c) => ({ ...c, col: c.col - offset }));
      const clean = part.replace(/\|/g, ' ');
      if (clean.trim() === '' && !own.length) return;
      push({ type: 'pair', segments: buildSegments(own, clean) });
    });
  }

  // Drop a leading untagged block that only repeats the title.
  const first = sections[0];
  if (first && first.id === '') {
    const t = normalize(title);
    first.slides = first.slides.map((s) => s.filter((l) => !(l.type === 'pair' && normalize(lineText(l)) === t)));
  }
  for (const s of sections) s.slides = s.slides.map(trimBlanks).filter((sl) => sl.length);
  return { sections: sections.filter((s) => s.slides.length), info };
}

function normalize(s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); }

function trimBlanks(lines) {
  const out = [];
  for (const l of lines) {
    if (l.type === 'blank' && (!out.length || out[out.length - 1].type === 'blank')) continue;
    out.push(l);
  }
  while (out.length && out[out.length - 1].type === 'blank') out.pop();
  return out;
}

/** Plain lyric text of a line. */
export function lineText(line) {
  if (line.type !== 'pair') return '';
  return line.segments.map((s) => s.text).join('').replace(/\s+/g, ' ').trim();
}

/** Full parse: XML string -> song object. */
export function parseSong(xml) {
  const meta = readSongXml(xml);
  const { sections, info } = parseLyrics(meta.lyrics, meta.title);
  if (!meta.key) {
    const tono = info.map((s) => /tono\s*:\s*([A-G][#b]?m?)/i.exec(s)).find(Boolean);
    if (tono) meta.key = tono[1];
  }
  return { ...meta, sections, info };
}

/**
 * Sections in the order the song should be presented: the <presentation>
 * field ("V1 C V2 C") when present, otherwise the order in the file.
 */
export function presentationOrder(song) {
  const ids = song.presentation.split(/\s+/).filter(Boolean);
  if (!ids.length) return song.sections;
  const byId = new Map();
  for (const s of song.sections) if (!byId.has(s.id.toLowerCase())) byId.set(s.id.toLowerCase(), s);
  const ordered = ids.map((id) => byId.get(id.toLowerCase())).filter(Boolean);
  return ordered.length ? ordered : song.sections;
}

// ---------- Transposition ----------

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

function noteIndex(n) {
  const i = SHARPS.indexOf(n);
  return i >= 0 ? i : FLATS.indexOf(n);
}

function shiftNote(note, steps, flats) {
  const i = noteIndex(note);
  if (i < 0) return note;
  return (flats ? FLATS : SHARPS)[(((i + steps) % 12) + 12) % 12];
}

/** True if the token looks like a chord we know how to transpose. */
export function isChord(tok) {
  return /^[A-G][#b]?[^/\s]*(\/[A-G][#b]?)?$/.test(tok);
}

/** Use flats when the target key is a flat key. */
export function prefersFlats(key, steps) {
  if (!key) return false;
  return FLAT_KEYS.has(transposeChord(key, steps, true));
}

export function transposeChord(tok, steps, flats = false) {
  if (!steps) return tok;
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(tok);
  if (!m) return tok;
  let out = shiftNote(m[1], steps, flats) + m[2];
  if (m[3]) out += '/' + shiftNote(m[3], steps, flats);
  return out;
}
