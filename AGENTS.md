# AGENTS.md

Instructions for AI agents working in this repo. Keep this file under 200 lines.

## Project profile

The owner fills this in. Keep one answer per line. `?` means not answered yet.

- **Name:** Songbook
- **Goal, in one sentence:** Keep my guitar songs organized and ready to present from a website.
- **Status:** active
- **Visibility:** public
- **Type:** personal
- **Kind:** music, with a small website (code)
- **Collaborators:** none
- **Sensitive data:** none
- **Content language:** both (songs mostly in Spanish, website text in English)
- **Review pendings:** only when asked

### What can the agent do without asking?

Answer `yes` or `ask`. `?` counts as `ask`.

- **Edit files for a task I requested:** yes
- **Start tasks listed in "Agent can do now":** yes
- **Fix items in `issues.md`:** ask
- **Commit:** ask
- **Push:** ask

Always ask before deleting files the owner made, rewriting git history, changing who can see the repo, spending money, or sending a message to someone.

## Workflow

**At the start of a session**

1. Read `pendings.md`. Read `issues.md` when the work is about improving the repo.
2. If the owner asked for something specific, do that first, and mention only pendings that are urgent or overdue.
3. Otherwise, give a short summary: what waits on the owner, what the agent can do, and dates that have arrived. Then propose one next step.

**At the end of a task**

1. Check that the result works. If something could not be checked, say so.
2. Update `pendings.md`, `issues.md` and `README.md` if the work changed them.
3. Commit or push only as the profile allows.

## Pendings and issues

| File          | Use it for                                                      | Example                       |
| ------------- | --------------------------------------------------------------- | ----------------------------- |
| `pendings.md` | Tasks, decisions, answers and dates                             | "Renew the contract in April" |
| `issues.md`   | Bugs and improvements to the repo, its code or its documents    | "The search page is broken"   |

- Each item goes in only one file. Do not create other task lists.
- One action per item. Dates are `YYYY-MM-DD`.
- A note under an item is the owner's answer: follow it.
- Under "Agent needs your OK", only the owner ticks the box. `[x]` means go ahead.
- If an issue needs a decision from the owner, add the question to `pendings.md` with a link to the issue.
- Look at the real files before adding an item, and do not add duplicates.
- Finished items go to "Done" with the date. Keep the last 10.

## Rules

- **README:** in English, unless the owner says otherwise. Other content follows the profile.
- **Secrets:** never write passwords, keys or codes in any file. If you find one, tell the owner: deleting it does not remove it from git history.
- **Private data:** do not copy it into new files or send it to outside services.
- **Public repo:** before each commit, check the changes for personal data and secrets.
- **Job project:** do not add client, company or student data.
- **Collaborators:** they can read everything in the repo, including `pendings.md` and old commits. Write with that in mind.
- **`inputs/`:** raw files to process. Git ignores them, except `old-agents.md`. Do not delete them.
- **Facts:** do not guess missing information. Say what is missing.

## About this project

The site is plain HTML and JavaScript on GitHub Pages: no build step and no dependencies. `README.md` explains the song format and how to use the site.

**Important files**

- `songs/<folder>/`: the songs, in OpenSong XML. These files are the correct source for everything about a song. Each folder is a group on the home page.
- `songs.json`: generated from `songs/`. Never edit it by hand. If it disagrees with `songs/`, rebuild it.
- `js/opensong.js`: parser and transposer, shared by the browser and Node. Keep it free of DOM code.
- `index.html` (song list), `song.html` (song page and presentation mode), `js/theme.js`, `css/style.css`.

**Commands** (need Node 22; if it is not installed, say that the tests were not run)

- `npm test`: parser tests. Also checks that every file in `songs/` can be read.
- `npm run build`: rebuilds `songs.json`.
- `python -m http.server`: serves the site locally. Opening the HTML files directly does not work.

**Rules**

- A push to `main` that changes songs, the parser or the index script runs `.github/workflows/songs-index.yml`, which tests and may commit a new `songs.json`. Pull before working.
- Songs in `himnario1962` are named `NNN Title.xlm`, with the three-digit hymn number. The `.xlm` extension is accepted: do not rename files to "fix" it, because song links use the file path.
- In lyrics, columns matter: a chord sits above the letter in the same column of the next line. Do not reformat or trim spaces.
- Do not invent missing lyrics, chords or keys.
