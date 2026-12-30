# Songbook

My guitar songs, organized and ready to present: https://thyrs.github.io/songbook

## Adding songs

1. Put OpenSong song files in a folder under `songs/` (for example `songs/himnario1962/`).
   Each folder shows up as a group on the home page. Any extension works (`.xml`, or none, as OpenSong saves them).
2. Commit and push. A GitHub Action rebuilds `songs.json` (the song list) automatically.
   To rebuild it by hand: `node scripts/build-index.mjs`.

OpenSong lyrics rules the site understands:

| Line starts with | Meaning |
| --- | --- |
| `[V1]`, `[C]`, `[C2]`, `[B]`, `[P]`… | Section (Verse 1, Chorus, Chorus 2, Bridge, Pre-chorus) |
| `.` | Chord line. Chords sit above the letter in the same column of the next line |
| space | Lyric line. `\|\|` starts a new slide, `_` stretches a syllable |
| `;` | Comment, not shown |
| `. Tono: G Ritmo: 4/4` | Shown as song info, used as the key if `<key>` is empty |

The `<presentation>` field (for example `V1 C V2 C`) sets the slide order in presentation mode.

## Using it

- **Home page**: one dropdown per folder (remembers which are open). Search by title, number, author or folder; Enter opens the first match. 🌙/☀️ switches light/dark.
- **Song page**: chords or lyrics only, transpose (− / +), text size, print (two columns).
- **Present** (or press `P`): full screen, one section per slide, text sized to fill the screen.
  - Next: → ↓ Space Enter PageDown (presentation clickers send PageDown) or click/swipe
  - Back: ← ↑ PageUp Backspace
  - `C` chords on/off · `T` light/dark · `B` black screen · `Home`/`End` first/last · `Esc` exit

## Files

| File | What it is for |
| --- | --- |
| `songs/` | The songs, one folder per group |
| `songs.json` | The song list. Generated: do not edit it by hand |
| `index.html`, `song.html`, `css/`, `js/` | The website |
| `scripts/` | Song list builder and tests |
| `AGENTS.md` | Project profile, permissions and rules for AI agents |
| `pendings.md` | Tasks, decisions and dates |
| `issues.md` | Bugs and improvements |
| `inputs/` | Raw files to process. Not in git |

## Development

To try the site on your computer, run `python -m http.server` in this folder and open http://localhost:8000. Opening `index.html` directly does not work.

`node --test scripts/opensong.test.mjs` runs the parser tests. No build step: the site is plain HTML and JavaScript.
