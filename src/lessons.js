import { execute, findCommit, history, sampleRepo, tip } from "./git.js"

// Build each starting position with exactly the same commands students use.
export function start(lesson) {
  let repo = sampleRepo()
  for (const line of lesson?.setup ?? []) {
    const result = execute(repo, line)
    if (result.error) throw Error(result.output)
    repo = result.repo
  }
  return repo
}

const color = "color: white"
const theme = ["git switch -c dark-mode", 'edit theme.css "color: white"']
const saved = [...theme, "git add theme.css", 'git commit -m "Light text"']
const integrated = ["git merge docs", "git switch docs"]
const mistake = ['edit index.html "Site offline"', "git add .", 'git commit -m "Hide homepage"']
const at = (repo, name) => repo.current === name
const latest = repo => findCommit(repo, tip(repo))
const includes = (repo, id) => history(repo).some(commit => commit.id === id)
const restored = (repo, initial) => {
  const bad = tip(initial)
  return at(repo, "main") && latest(repo).parents[0] === bad &&
    latest(repo).files["index.html"] === findCommit(initial, latest(initial).parents[0]).files["index.html"]
}

export const lessons = [
  {
    title: "Branch out",
    level: "Beginner",
    description: "You’re building a dark theme for the Acorn website. Give yourself a separate branch so the main site stays untouched.",
    tasks: [
      ["Create a branch called `dark-mode` from `main`", "git branch dark-mode",
        (r, initial) => r.branches["dark-mode"] === tip(initial) && r.branches.main === tip(initial)],
      ["Switch to `dark-mode`", "git switch dark-mode", r => at(r, "dark-mode")]
    ],
    takeaway: "A branch is a movable name for a commit. HEAD tells you which branch you’re on."
  },
  {
    title: "Save your work",
    level: "Beginner",
    description: "You’ve edited the text color. Choose the file to include, then save a snapshot on dark-mode.",
    setup: theme,
    tasks: [
      ["Stage `theme.css`", "git add theme.css", r => r.index["theme.css"] === color],
      ["Commit the change with a message", 'git commit -m "Light text"',
        r => at(r, "dark-mode") && latest(r).files["theme.css"] === color]
    ],
    takeaway: "Staging selects content for the next commit. A commit preserves that snapshot."
  },
  {
    title: "Catch up main",
    level: "Beginner",
    setup: saved,
    description: "The theme is ready. Bring the new commit into main. Since main hasn’t moved, Git can fast-forward.",
    tasks: [
      ["Switch back to `main`", "git switch main", r => at(r, "main")],
      ["Fast-forward `main` to `dark-mode`", "git merge dark-mode",
        (r, initial) => r.branches.main === tip(initial)]
    ],
    takeaway: "A fast-forward moves a branch to an existing commit. It creates no extra commit."
  },
  {
    title: "Two paths meet",
    level: "Intermediate",
    description: "While you styled the header, a teammate wrote the docs. Both branches have new commits. Combine their work.",
    tasks: [
      ["Merge `docs` into `main`", "git merge docs", (r, initial) =>
        at(r, "main") && latest(r).parents[0] === tip(initial) && latest(r).parents[1] === initial.branches.docs]
    ],
    takeaway: "A merge commit has two parents. Both histories remain visible in the graph."
  },
  {
    title: "Tidy up",
    level: "Intermediate",
    description: "The documentation is already on main. Remove the old branch name while keeping its commits.",
    setup: integrated,
    tasks: [
      ["Switch to `main`", "git switch main", r => at(r, "main")],
      ["Delete the merged `docs` branch", "git branch -d docs",
        (r, initial) => !r.branches.docs && includes(r, initial.branches.docs)]
    ],
    takeaway: "Deleting a merged branch removes the name. Its commits are still reachable from main."
  },
  {
    title: "Undo a change",
    level: "Intermediate",
    description: "The last commit hid the homepage. Restore it while preserving the history your teammates already have.",
    setup: mistake,
    tasks: [["Revert the last commit on `main`", "git revert HEAD", restored]],
    takeaway: "Revert adds a new commit that reverses the previous change."
  },
  {
    title: "Rescue a commit",
    level: "Advanced",
    description: "You saved a maintenance page directly on main. Keep that version on a new branch and restore the public site.",
    setup: mistake,
    tasks: [
      ["Keep the current commit on `maintenance`", "git branch maintenance",
        (r, initial) => r.branches.maintenance === tip(initial)],
      ["Revert the change on `main`", "git revert HEAD", restored]
    ],
    takeaway: "The new branch still points to your work, even after main advances."
  },
  {
    title: "Resolve a conflict",
    level: "Advanced",
    description: "Two teammates chose different text colors. Merge ocean into main and keep the blue version.",
    setup: ["git switch -c ocean", 'edit theme.css "color: blue"', "git add .", 'git commit -m "Blue text"',
      "git switch main", 'edit theme.css "color: red"', "git add .", 'git commit -m "Red text"'],
    tasks: [
      ["Merge `ocean` into `main`", "git merge ocean",
        (r, initial) => at(r, "main") && (r.merge?.theirs === initial.branches.ocean || includes(r, initial.branches.ocean))],
      ["Set `theme.css` to `color: blue`", 'edit theme.css "color: blue"', r => r.files["theme.css"] === "color: blue"],
      ["Stage the resolved file", "git add theme.css", r => r.index["theme.css"] === "color: blue"],
      ["Commit the merge", 'git commit -m "Resolve theme"',
        (r, initial) => at(r, "main") && latest(r).parents[0] === tip(initial) &&
          latest(r).parents[1] === initial.branches.ocean && latest(r).files["theme.css"] === "color: blue"]
    ],
    takeaway: "Resolving a conflict means choosing the final content, staging it and finishing the merge."
  }
]

export function progress(lesson, repo) {
  const initial = start(lesson)
  return lesson.tasks.map(([, , check]) => check(repo, initial))
}

export const commands = [
  ["git status", "See your active branch, staged files and edits."],
  ["git branch", "List branches. The star marks the current one."],
  ["git branch dark-mode", "Create a branch here without switching."],
  ["git switch dark-mode", "Move to an existing branch."],
  ["git switch -c experiment", "Create a branch and switch to it."],
  ["git branch -d docs", "Delete a branch if its work is merged."],
  ["git log --oneline", "Show commits reachable from the current branch."],
  ["ls", "List the files in this simulated workspace."],
  ["cat theme.css", "Read a practice file."],
  ['edit theme.css "color: blue"', "Replace a practice file with one line of text."],
  ["git add theme.css", "Stage the current contents of one file."],
  ["git add .", "Stage all files."],
  ['git commit -m "Blue text"', "Save staged content with a message."],
  ["git merge docs", "Bring the named branch into the current one."],
  ["git merge --abort", "Cancel an unfinished merge and discard conflict edits."],
  ["git revert HEAD", "Reverse the last ordinary commit with a new one."],
  ["undo", "Undo one simulation change."],
  ["redo", "Restore an undone change."],
  ["clear", "Clear the terminal display."],
  ["help", "Open this command guide."]
]
