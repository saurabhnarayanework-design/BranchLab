import assert from "node:assert/strict"
import test from "node:test"
import { once } from "node:events"
import { createApp } from "../server.js"

test("The preview serves the app and excludes unrelated files", async t => {
  const server = createApp().listen(0, "127.0.0.1")
  await once(server, "listening")
  t.after(() => server.close())
  const base = "http://127.0.0.1:" + server.address().port
  const index = await fetch(base)
  assert.match(await index.text(), /BranchLab/)
  for (const asset of ["src/app.js", "src/icons.js", "src/git.js", "src/lessons.js",
    "src/style.css", "src/hills.svg", "src/graph.js", "src/mark.svg"]) {
    const response = await fetch(base + "/" + asset)
    assert.equal(response.status, 200, asset)
    assert.ok((await response.text()).length)
  }
  for (const path of ["/.git/config", "/package.json", "/.env", "/server.js", "/test/git.test.js"]) {
    assert.equal((await fetch(base + path)).status, 404)
  }
  assert.equal((await fetch(base, { method: "POST" })).status, 404)
})
