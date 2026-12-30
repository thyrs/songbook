# Issues

Bugs and improvements to the repo, its code or its documents. Tasks, decisions and dates go in [pendings.md](pendings.md).

Format: `- [ ] what is wrong or could be better`. Add details under it, such as steps to repeat a bug.

## 🔴 Broken

- [ ] The offline version does not work: it shows "songs.json is missing" on Windows 11.
  - Likely cause: `index.html` was opened directly as a file, and browsers block `fetch` of local files. `song.html` has the same limit.
  - For now: run `python -m http.server` in the repo folder and open http://localhost:8000.

## 🟡 Improvements

- [ ] Two songs appear twice on the home page. In `songs/himnario1962/`, these are identical to the file without "copy": `675 A la imagen de Dios copy.xlm` and `679 Qué bella historia copy.xlm`.
- [ ] `songs/himnario1962/689 Si en verdad eres salvo.xlm` has no lyrics.
- [ ] Two files in `songs/himnario1962/` do not follow `NNN Title.xlm`: `008.xml` and `121Por sobre el goce terrenal.xlm`. Renaming them changes their links.
- [ ] 112 of 113 songs have an empty `<key>` field, so the home page shows no key for them.

## 💡 Ideas

Not decided yet. The agent does not start these.

## ✅ Done

The last 10, newest first. Format: `- YYYY-MM-DD: what changed`.
