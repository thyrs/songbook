# Project template

A starting point for repos managed with AI agents. During setup, the agent replaces this README with one for your project.

## Files

| File           | What it is for                                               |
| -------------- | ------------------------------------------------------------ |
| `AGENTS.md`    | Project profile, permissions and rules for the agent         |
| `README.md`    | Explains the project to people                               |
| `pendings.md`  | Tasks, decisions and dates, for you and for the agent        |
| `issues.md`    | Bugs and improvements to the repo or code                    |
| `inputs/`      | Raw files to process. Not in git, except `old-agents.md`     |
| `.gitignore`   | Keeps secrets, inputs and temporary files out of git         |

## Start a new project

1. Copy these files to a new folder with your project's name. Do not copy the template's `.git` folder, if it has one.
2. Write your idea in `inputs/idea.md`, replacing any text already there. Any language and format is fine.
3. In `AGENTS.md`, answer what you can in **Project profile**, including what the agent can do without asking. Leave `?` where you are not sure.
4. Open the folder with your agent and say: **"Set up this project."**
5. Answer its questions and review the result.

## Use it on an existing project

1. If the project already has an `AGENTS.md`, rename it to `old-agents.md`.
2. Copy this `template/` folder into the project, without its `.git` folder if it has one.
3. From `template/`, copy `AGENTS.md` and any other files the project does not have to the project's main folder. Keep the project's own README and `.gitignore`.
4. Follow steps 2 to 5 of **Start a new project**, from the project's main folder.

When you approve the setup, the agent moves `old-agents.md` to `inputs/` as a reference, and it is included in your next commit. The agent then tells you that `template/` can be deleted. It does not delete it for you.

## Day to day

- Ask **"What is pending?"** to see what waits on you and what the agent can do.
- Tick `[x]` under "Agent needs your OK" to approve something.
- Write new tasks in `pendings.md` and improvements in `issues.md`.
