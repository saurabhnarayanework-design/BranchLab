// A repository lives entirely in memory. Commands operate on a copy.
export function tip(repo) {
  return repo.branches[repo.current]
}

export function findCommit(repo, id) {
  return repo.commits.find(commit => commit.id === id)
}

function snapshot(repo, id = tip(repo)) {
  return findCommit(repo, id)?.files ?? {}
}

function changed(before, after) {
  const names = new Set([...Object.keys(before), ...Object.keys(after)])
  return [...names].filter(name => before[name] !== after[name])
}

function requireClean(repo) {
  if (repo.merge || changed(snapshot(repo), repo.index).length || changed(repo.index, repo.files).length) {
    throw Error("Finish your changes first. Try git status.")
  }
}

function identifier(repo) {
  // Short, reproducible practice IDs. Real Git computes a hash from the commit.
  return ((repo.commits.length + 1) * 0x39ac87 % 0x1000000).toString(16).padStart(6, "0")
}

function move(repo, id) {
  repo.branches[repo.current] = id
  repo.index = { ...snapshot(repo) }
  repo.files = { ...repo.index }
}

function save(repo, message, secondParent) {
  const id = identifier(repo)
  const parents = [tip(repo), secondParent].filter(Boolean)
  repo.commits.push({ id, parents, message, files: { ...repo.index } })
  repo.branches[repo.current] = id
  repo.merge = null
  return `[${repo.current} ${id}] ${message}`
}

export function sampleRepo() {
  const repo = {
    commits: [], branches: { main: null }, current: "main",
    index: {}, files: {}, merge: null
  }
  repo.index["README.md"] = "Acorn website"
  save(repo, "Initial commit")
  repo.index["index.html"] = "Hello, Acorn"
  save(repo, "Add homepage")
  repo.branches.docs = tip(repo)
  repo.current = "docs"
  repo.index["README.md"] = "Welcome to Acorn"
  save(repo, "Write docs")
  repo.current = "main"
  move(repo, tip(repo))
  repo.index["theme.css"] = "color: black"
  save(repo, "Style header")
  repo.files = { ...repo.index }
  return repo
}

// Walk both parents of a merge, without visiting a commit twice.
export function history(repo, start = tip(repo)) {
  const seen = new Set()
  const pending = [start]
  while (pending.length) {
    const id = pending.pop()
    if (seen.has(id)) continue
    seen.add(id)
    pending.push(...findCommit(repo, id).parents)
  }
  return repo.commits.filter(commit => seen.has(commit.id)).reverse()
}

function branchTip(repo, name) {
  if (!Object.hasOwn(repo.branches, name)) throw Error(`No branch named '${name}'. Try git branch.`)
  return repo.branches[name]
}

function createBranch(repo, name) {
  if (!/^[a-zA-Z0-9_][a-zA-Z0-9_-]{0,23}$/.test(name) || name === "HEAD" || name === "__proto__") {
    throw Error("Use up to 24 letters, numbers, underscores or dashes. Start with a letter or number.")
  }
  if (Object.hasOwn(repo.branches, name)) throw Error(`Branch '${name}' already exists.`)
  repo.branches[name] = tip(repo)
  return `Created branch '${name}' at ${tip(repo)}.`
}

function status(repo) {
  const lines = [`On branch ${repo.current}`]
  const unresolved = repo.merge?.conflicts ?? []
  const staged = changed(snapshot(repo), repo.index)
  const edited = changed(repo.index, repo.files).filter(name => !unresolved.includes(name))
  if (repo.merge) lines.push(`Merging ${repo.merge.name}. Finish with git commit -m "Merge changes" or git merge --abort.`)
  if (unresolved.length) lines.push("Unmerged: " + unresolved.join(", "))
  if (staged.length) lines.push("Staged: " + staged.join(", "))
  if (edited.length) lines.push("Unstaged: " + edited.join(", "))
  if (lines.length === 1) lines.push("nothing to commit, working tree clean")
  return lines.join("\n")
}

function merge(repo, name) {
  if (name === "--abort") {
    if (!repo.merge) throw Error("No merge in progress.")
    repo.merge = null
    move(repo, tip(repo))
    return "Merge cancelled. Restored the original snapshot."
  }
  requireClean(repo)
  const theirs = branchTip(repo, name)
  const ours = history(repo)
  const incoming = history(repo, theirs)
  if (ours.some(commit => commit.id === theirs)) return "Already up to date."
  if (incoming.some(commit => commit.id === tip(repo))) {
    move(repo, theirs)
    return "Fast-forward to " + theirs
  }

  const common = ours.find(commit => incoming.some(other => other.id === commit.id))
  const conflicts = []
  const other = snapshot(repo, theirs)
  for (const file of changed(common.files, other)) {
    if (repo.files[file] === other[file]) continue
    if (repo.files[file] !== common.files[file]) {
      conflicts.push(file)
      repo.files[file] = `<<<<<<< HEAD\n${repo.files[file]}\n=======\n${other[file]}\n>>>>>>> ${name}`
    } else {
      repo.files[file] = other[file]
      repo.index[file] = other[file]
    }
  }
  if (conflicts.length) {
    repo.merge = { name, theirs, conflicts }
    return `CONFLICT in ${conflicts.join(", ")}. Use cat, edit, git add, then git commit.`
  }
  return save(repo, `Merge ${name} into ${repo.current}`, theirs)
}

function apply(repo, args) {
  const [program, command, a, b] = args
  if (program === "ls" && args.length === 1) return Object.keys(repo.files).join("  ")
  if (program === "cat" && args.length === 2) {
    if (!Object.hasOwn(repo.files, command)) throw Error("File absent. Try ls.")
    return repo.files[command]
  }
  if (program === "edit" && args.length >= 3) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,38}$/.test(command)) throw Error("Choose a simple file name such as theme.css.")
    repo.files[command] = args.slice(2).join(" ")
    return `Edited ${command}. Use git add ${command} to stage it.`
  }
  if (program !== "git") throw Error("This is a simulator. Type help to see the supported commands.")
  switch (command) {
    case "status":
      if (args.length === 2) return status(repo)
      break
    case "log":
      if (args.length === 2 || (args.length === 3 && a === "--oneline")) {
        return history(repo).map(commit => commit.id + " " + commit.message).join("\n")
      }
      break
    case "branch":
      if (args.length === 2) {
        return Object.keys(repo.branches).map(name => (name === repo.current ? "* " : "  ") + name).join("\n")
      }
      if (repo.merge) throw Error("Finish or abort the merge first.")
      if (args.length === 3) return createBranch(repo, a)
      if (args.length === 4 && a === "-d") {
        if (b === repo.current) throw Error("Switch away from the branch before deleting it.")
        const id = branchTip(repo, b)
        if (!history(repo).some(commit => commit.id === id)) throw Error("Branch contains unmerged work.")
        delete repo.branches[b]
        return `Deleted branch ${b} (was ${id}).`
      }
      break
    case "switch":
    case "checkout": {
      const create = args.length === 4 && a === (command === "switch" ? "-c" : "-b")
      if (args.length !== 3 && !create) break
      requireClean(repo)
      const name = create ? b : a
      if (create) createBranch(repo, name)
      const id = branchTip(repo, name)
      repo.current = name
      move(repo, id)
      return `Switched to ${create ? "a new " : ""}branch '${name}'.`
    }
    case "add": {
      if (args.length !== 3) break
      const files = a === "." ? Object.keys(repo.files) : [a]
      for (const file of files) {
        if (!Object.hasOwn(repo.files, file)) throw Error("File absent. Try ls.")
        if (repo.merge?.conflicts.includes(file)) {
          if (repo.files[file].startsWith("<<<<<<<")) throw Error(`Resolve ${file} with edit first.`)
          repo.merge.conflicts = repo.merge.conflicts.filter(name => name !== file)
        }
        repo.index[file] = repo.files[file]
      }
      return "Staged " + files.join(", ") + "."
    }
    case "commit":
      if (args.length !== 4 || a !== "-m" || !b.trim()) throw Error('Use git commit -m "Your message".')
      if (repo.merge?.conflicts.length) throw Error("Resolve and stage all conflicts first.")
      if (!repo.merge && !changed(snapshot(repo), repo.index).length) throw Error("Nothing staged. Try git status.")
      return save(repo, b.trim(), repo.merge?.theirs)
    case "merge":
      if (args.length === 3) return merge(repo, a)
      break
    case "revert": {
      if (args.length !== 3 || a !== "HEAD") break
      requireClean(repo)
      const last = findCommit(repo, tip(repo))
      if (last.parents.length !== 1) throw Error("Only ordinary commits can be reverted here.")
      repo.index = { ...snapshot(repo, last.parents[0]) }
      repo.files = { ...repo.index }
      return save(repo, `Revert "${last.message}"`)
    }
    default:
      break
  }
  throw Error("Unsupported command or arguments. Type help for examples.")
}

export function execute(original, input) {
  try {
    if (input.length > 240) throw Error("Keep commands under 241 characters.")
    const tokens = input.trim().match(/"[^"]*"|'[^']*'|\S+/g) ?? []
    const args = tokens.map(token => {
      if (/^("[^"]*"|'[^']*')$/.test(token)) return token.slice(1, -1)
      if (/["']/.test(token)) throw Error("Check your quotes. Surround the whole argument with matching quotes.")
      return token
    })
    const repo = structuredClone(original)
    const output = apply(repo, args)
    return { repo, output, changed: JSON.stringify(repo) !== JSON.stringify(original), error: false }
  } catch (error) {
    return { repo: original, output: error.message, changed: false, error: true }
  }
}
