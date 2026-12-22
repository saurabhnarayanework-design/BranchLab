import test from "node:test"
import assert from "node:assert/strict"
import { execute, history, sampleRepo, tip } from "../src/git.js"
import { lessons, progress, start } from "../src/lessons.js"

function run(repo, ...commands) {
  for (const command of commands) {
    const result = execute(repo, command)
    assert.equal(result.error, false, command + " → " + result.output)
    repo = result.repo
  }
  return repo
}

for (const lesson of lessons) {
  test("Play through " + lesson.title, () => {
    let repo = start(lesson)
    assert.ok(!progress(lesson, repo).every(Boolean))
    for (const [index, [, command]] of lesson.tasks.entries()) {
      repo = run(repo, command)
      assert.ok(progress(lesson, repo)[index])
    }
    assert.ok(progress(lesson, repo).every(Boolean))
  })
}

test("Creation does not switch branches or alter the starting object", () => {
  const initial = sampleRepo()
  const repo = run(initial, "git branch demo")
  assert.equal(repo.current, "main")
  assert.equal(repo.branches.demo, tip(initial))
  assert.equal(initial.branches.demo, undefined)
})

test("Equivalent commands solve a task without matching a string", () => {
  const repo = run(sampleRepo(), "git checkout -b dark-mode")
  assert.deepEqual(progress(lessons[0], repo), [true, true])
  const wrong = run(sampleRepo(), "git switch docs", "git switch -c dark-mode")
  assert.ok(!progress(lessons[0], wrong).every(Boolean))
})

test("Only staged content is committed, later edits survive", () => {
  const repo = run(sampleRepo(), "edit a.txt one", "git add a.txt", "edit a.txt two", "git commit -m 'Save one'")
  assert.equal(repo.commits.at(-1).files["a.txt"], "one")
  assert.equal(repo.files["a.txt"], "two")
  assert.match(execute(repo, "git status").output, /Unstaged: a.txt/)
  assert.equal(execute(repo, "git switch docs").error, true)
})

test("Both sides of a merge remain reachable after branch deletion", () => {
  const repo = run(sampleRepo(), "git merge docs", "git branch -d docs")
  assert.equal(history(repo).length, 5)
  assert.equal(repo.files["README.md"], "Welcome to Acorn")
  assert.equal(repo.files["theme.css"], "color: black")
})

test("A fast-forward followed by another merge has no extra commits", () => {
  const repo = start(lessons[2])
  const after = run(repo, "git switch main", "git merge dark-mode", "git merge dark-mode")
  assert.equal(after.commits.length, repo.commits.length)
})

test("A conflict must be resolved or aborted", () => {
  const before = start(lessons[7])
  const repo = run(before, "git merge ocean")
  assert.match(execute(repo, "cat theme.css").output, /<<<<<<< HEAD/)
  for (const cmd of ["git branch x", "git switch ocean", "git add .", 'git commit -m "skip"']) {
    assert.equal(execute(repo, cmd).error, true)
  }
  assert.deepEqual(run(repo, "git merge --abort"), before)
})

test("Read-only commands keep the model unchanged", () => {
  for (const input of ["git log", "git status", "git branch", "ls", "cat theme.css"]) {
    const result = execute(sampleRepo(), input)
    assert.equal(result.changed, false)
    assert.equal(result.error, false)
  }
})

test("Invalid arguments and shell syntax cannot change the starting state", () => {
  const original = sampleRepo()
  for (const cmd of ["git branch -d main", "git branch -d docs", "git branch __proto__", "git switch toString",
    "git branch main", "git switch -c", "git status && echo hello", "git add ../x", 'git commit -m "oops',
    "git merge --abort", "git commit -m empty", "edit ../outside x", "git branch " + "x".repeat(250)]) {
    const result = execute(original, cmd)
    assert.equal(result.error, true, cmd)
    assert.equal(result.repo, original)
  }
  assert.deepEqual(original, sampleRepo())
})
