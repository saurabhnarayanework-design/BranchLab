# Trace a command through BranchLab

Start with [five small exercises](BUILD.md). Then open the full project in VS Code. Command+P finds a file. Command+F finds a function inside it.

## Follow the first challenge

```text
You type git branch dark-mode
           ↓
index.html form → app.js submit → git.js execute → apply → createBranch
                        ↓
                    change → update → lessons.js progress
                                   → graph.js draw
                                   → browser storage
```

1. In [index.html](../index.html), find `id="prompt"`. A form groups the label and command input so Enter can submit them together. The script tag uses `type="module"` so JavaScript can load functions from other files.
2. In [app.js](../src/app.js), find `$("prompt").onsubmit`. The helper `$` looks up an element by ID. The event object describes the submission. `preventDefault()` stops the browser reloading the page. `submit(input.value)` passes the typed string into our code.
3. In `submit`, trim extra spaces, skip an empty line and remember the command for the arrow keys. Commands like help only affect the screen. Other commands go to `execute`.
4. In [git.js](../src/git.js), find `execute`. It groups the command into words while preserving quoted messages. It copies the repository with `structuredClone`. The copy gives us a safe way to discard partial changes after an error.
5. In `apply`, array destructuring names the first four words `program`, `command`, `a` and `b`. Here they are git, branch, dark-mode and undefined. `switch` chooses the branch operation. There are three words, so we call `createBranch`.
6. In `createBranch`, reject invalid and duplicate names. `repo.branches[name] = tip(repo)` is the line you built in Lesson 2. `tip(repo)` reads the commit ID stored under the selected branch name. Creating a branch leaves `repo.current` alone.
7. Back in `execute`, the return value includes the updated copy, the text to display, whether the state changed and whether the command failed. A thrown error goes to `catch` and returns the original repository.
8. Back in `app.js`, `change` saves the previous repository for Undo, drops old Redo history and selects the new copy. `update` refreshes the screen. `log` adds a line of output to the simulated terminal.
9. In [lessons.js](../src/lessons.js), `progress` calls the test function for each objective. The first test checks that both names point to the original commit. The second checks the current branch. After one command, only the first check passes.
10. In [graph.js](../src/graph.js), `layout` assigns each commit a row and column. A commit appears later than all its parents. `draw` turns those coordinates into curved lines and buttons. An additional branch changes a label without creating a fifth commit.
11. In `app.js`, `store` serializes the repositories and earned marks as JSON, a text representation of data. Browser storage keeps this text between visits. Reloading calls `load`. Private browsing or blocked storage can prevent it from persisting.

Repeat with `git switch dark-mode`. Find the `switch` case in `apply`. It checks for uncommitted work, looks up the new branch and changes `repo.current`. `move` refreshes the staging area and files from the selected snapshot. Both objectives now pass.

## How changes become commits

Open Sandbox, then run these commands in its terminal. Inspect the graph after each one.

| Command | What to look for |
| --- | --- |
| `git switch -c demo` | A new branch shares the existing commit. |
| `edit theme.css "color: blue"` | Only the working file changes. |
| `git add theme.css` | The staging area, called `index` in the source, gets a copy of blue. |
| `edit theme.css "color: red"` | The working file becomes red. The staged copy stays blue. |
| `git status` | The same file appears under both staged and unstaged changes. |
| `git commit -m "Blue text"` | Click the newest commit. Its file contains blue. |
| `cat theme.css` | The working copy still has red. |

In `save`, the new commit stores a copy of `repo.index`. Its first parent is the previous commit ID. A merge may provide a second parent. Only the selected branch moves. This explains why the working copy can differ from the most recent commit.

## How merges work

`history` walks from a commit to its parents, remembering IDs it has already visited. `merge` compares the two histories. If the incoming commit already belongs to the current history, there is nothing to merge. If the current branch is behind the incoming branch, it can advance directly.

When both sides have moved, compare each file to a shared snapshot. Take a change from the other side when our copy stayed the same. If both sides made different changes, mark a conflict. The final challenge demonstrates this. Use `cat theme.css` to read the markers and `git merge --abort` to return to the starting snapshot.

## The remaining files

| File | Purpose |
| --- | --- |
| [package.json](../package.json) | Names the project, sets the supported Node version and defines the start and test commands. The private flag prevents accidental npm publication. |
| [server.js](../server.js) | Starts a local HTTP server bound to your computer and serves only the named app files. |
| [style.css](../src/style.css) | Controls layout, spacing, colors, graph labels and small screens. |
| [icons.js](../src/icons.js) | Defines line drawings reused in buttons. |
| [mark.svg](../src/mark.svg) and [hills.svg](../src/hills.svg) | Vector drawings for the logo and lesson artwork. |
| [test](../test) | Verifies behavior using Node's built-in test runner. |
| [test.yml](../.github/workflows/test.yml) | Asks GitHub to run the checks on three operating systems and two Node versions. |
| [.gitignore](../.gitignore) | Lists local files that Git should leave untracked. |

## Run and test a change

In a Mac terminal opened in the project folder, type `npm start`. npm looks up the start script in package.json and runs `node server.js`. Enter the printed address in a browser. Control+C stops the server. `npm test` runs `node --test`, which discovers test files and reports passing and failing checks.

Try changing the first task in your own copy so its hint suggests `git switch -c dark-mode`. Predict how the second hint and the automated tests behave. Undo the edit when you finish.

**Interview practice.** Explain how you could test this application without a browser. A good answer is that the repository is ordinary JavaScript data and `execute` accepts that data and a command. You can compare the returned state with the expected branch names, file contents and parent IDs independently of the visual design.
