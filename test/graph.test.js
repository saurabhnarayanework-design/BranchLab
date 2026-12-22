import test from "node:test"
import assert from "node:assert/strict"
import { execute } from "../src/git.js"
import { start, lessons } from "../src/lessons.js"
import { layout } from "../src/graph.js"

test("A merge is to the right of both parents and nodes never overlap", () => {
  for (const lesson of lessons) {
    let repo = start(lesson)
    for (const [, command] of lesson.tasks) {
      repo = execute(repo, command).repo
      const positions = layout(repo)
      const cells = [...positions.values()].map(p => p.col + "/" + p.row)
      assert.equal(new Set(cells).size, repo.commits.length)
      for (const commit of repo.commits) {
        for (const id of commit.parents) {
          assert.ok(positions.get(commit.id).col > positions.get(id).col)
        }
      }
    }
  }
})
