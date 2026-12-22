# BranchLab

Practise Git in a browser. Type a command, watch the graph move and click a commit to inspect its files.

![BranchLab showing the first challenge, a fork in the commit graph and a simulated terminal](docs/preview.png)

## Run locally

Install [Node.js](https://nodejs.org/) 22 or newer. Run these commands in a terminal.

```sh
git clone https://github.com/saurabhnarayanework-design/BranchLab.git
cd BranchLab
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Stop the server with Control+C. There are no packages to install. The app runs offline once you have the files and Node.

New to JavaScript? [Build a small version from scratch](docs/BUILD.md). The [source guide](docs/SOURCE.md) connects the exercises to the full app.

## Try the first two minutes

In the **BranchLab terminal** run each command separately.

```sh
git branch dark-mode
git branch
git switch dark-mode
```

After the first command two names point to the same snapshot. The star in the branch list tells you which branch is selected. After switching, look at HEAD and the terminal prompt. Click the newest purple commit to see the two names together.

- **Challenges** includes eight scenarios covering branches, staging, fast-forwards, merging, branch cleanup, reverting, rescuing work and conflicts. Select the challenge number to jump between them.
- **Sandbox** gives you an independent repository. Try `edit theme.css "color: blue"`, `git add theme.css` and `git commit -m "Blue text"`.
- **Command guide** shows the supported commands. Select an example to put it in the input. Enter runs it. Use ↑ and ↓ for history, Tab for completion and ? for help.
- **Undo** and **Redo** step through changes. **Reset** restores the current exercise and can be undone. Completed challenges stay credited.

## What is simulated?

The terminal interprets a small command vocabulary in JavaScript. It never invokes a shell, writes to a real repository or contacts a Git host. `edit` replaces a whole practice file. Commit IDs are deterministic practice labels. Branch names and command syntax are deliberately limited.

Files are flat and text-only. Merges compare whole files to one common ancestor and may ask you to resolve changes that real Git could combine automatically. Switch requires clean files. Revert supports only the latest single-parent commit. Remotes, rebasing, detached HEAD and real collaboration are outside this version.

Browser storage holds snapshots, messages and completion marks per site. History and undo stacks last for the tab session. Use sample text, keep private information out of the simulator and clear the site's storage to erase saved work. If storage is unavailable, work continues in memory.

## Development

Run `npm test` for the engine, all eight solutions, graph layout and local server tests. Read [CONTRIBUTING.md](CONTRIBUTING.md) to add a challenge or report a bug.

MIT licensed. See [LICENSE](LICENSE).
