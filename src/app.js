import { execute, sampleRepo } from "./git.js"
import { lessons, commands, progress, start } from "./lessons.js"
import { draw } from "./graph.js"
import { icon } from "./icons.js"

const $ = id => document.getElementById(id)
const input = $("command")
const dialog = $("modal")
const key = "branchlab-practice-v1"
const sessions = new Map()
let selected = 0
let completed = new Set()
let zoom = 1
let lastLesson = 0
let showHint = false
let historyIndex = 0

for (const node of document.querySelectorAll("[data-icon]")) node.outerHTML = icon(node.dataset.icon)

function session(repo) {
  return { repo, past: [], future: [], log: [] }
}

function current() {
  return sessions.get(selected)
}

function store() {
  try {
    const repos = [...sessions].map(([index, data]) => [index, data.repo])
    localStorage.setItem(key, JSON.stringify({ selected, lastLesson, completed: [...completed], repos }))
    $("storage").innerHTML = icon("cloud") + "Progress saved in this browser"
  } catch {
    $("storage").textContent = "Progress is available in this tab only"
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (!saved) return
    for (const [index, repo] of saved.repos) {
      if (!Number.isInteger(index) || index < -1 || index >= lessons.length || execute(repo, "git status").error) continue
      sessions.set(index, session(repo))
    }
    if (sessions.has(saved.selected)) selected = saved.selected
    if (lessons[saved.lastLesson]) lastLesson = saved.lastLesson
    completed = new Set(saved.completed.filter(n => lessons[n]))
  } catch {
    sessions.clear()
    selected = 0
  }
}

function text(tag, value, css = "") {
  const item = document.createElement(tag)
  item.className = css
  item.textContent = value
  return item
}

function open(title) {
  $("heading").textContent = title
  $("content").replaceChildren()
  if (!dialog.open) dialog.showModal()
  $("content").scrollTop = 0
  return $("content")
}

function insert(command) {
  dialog.close()
  input.value = command
  input.focus()
}

function guide() {
  const content = open("Command guide")
  content.append(text("p", "Select a command to put it in the terminal. Adjust the example before pressing Enter."))
  for (const [command, description] of commands) {
    const button = text("button", "", "entry")
    button.append(text("code", command), text("span", description))
    button.onclick = () => insert(command)
    content.append(button)
  }
}

function inspect(commit, branches) {
  const content = open("Commit " + commit.id)
  content.append(text("h3", commit.message))
  content.append(text("p", "Parents · " + (commit.parents.join(", ") || "First commit")))
  content.append(text("p", "Branches pointing here · " + (branches.join(", ") || "None")))
  for (const [file, value] of Object.entries(commit.files)) {
    content.append(text("h4", file), text("pre", value))
  }
}

function picker() {
  const content = open("Choose a challenge")
  content.append(text("p", `${completed.size} of ${lessons.length} completed · Work at your own pace.`))
  lessons.forEach((lesson, i) => {
    const row = text("button", "", "choice")
    row.setAttribute("aria-current", String(i === selected))
    row.append(text("span", completed.has(i) ? "✓" : String(i + 1).padStart(2, "0")),
      text("strong", lesson.title), text("small", lesson.level))
    row.onclick = () => select(i)
    content.append(row)
  })
}

function sandbox() {
  $("course").innerHTML = `<div class="scene"></div><div class="inner">
    <div class="label">${icon("box")} Free practice</div>
    <h1>Sandbox</h1>
    <p>Try any supported command here. Choose a file below to read it or use <code>edit</code> to change its contents.</p>
    <h3>Working files</h3><div id="files"></div>
    <button class="primary" id="resume">Back to challenges ${icon("arrow")}</button></div>`
  for (const file of Object.keys(current().repo.files)) {
    const button = text("button", "", "file")
    button.innerHTML = icon("file")
    button.append(document.createTextNode(file))
    button.onclick = () => submit("cat " + file)
    $("files").append(button)
  }
  $("resume").onclick = $("challenges").onclick
}

function renderCourse() {
  if (selected === -1) return sandbox()
  const lesson = lessons[selected]
  const checks = progress(lesson, current().repo)
  const next = checks.indexOf(false)
  const done = next === -1
  if (done) completed.add(selected)
  const last = selected === lessons.length - 1
  const number = String(selected + 1).padStart(2, "0")
  const marks = lessons.map((_, i) => `<span class="${completed.has(i) ? "passed" : i === selected ? "active" : ""}"></span>`)
  // This template uses authored lesson text only. User-provided text uses textContent.
  $("course").innerHTML = `<div class="scene"></div>
    <div class="inner">
      <div class="level">
        <button class="label" id="choose" title="Choose a challenge">Challenge ${number} / ${lessons.length.toString().padStart(2, "0")} ${icon("down")}</button>
        <span>${lesson.level}</span>
      </div>
      <div class="marks" aria-label="${completed.size} challenges completed">${marks.join("")}</div>
      <h1>${lesson.title}</h1>
      <p>${lesson.description}</p>
      <h3>Objectives</h3>
      <ul>${lesson.tasks.map(([label], i) => `<li class="${checks[i] ? "done" : ""}">
        <span>${checks[i] ? icon("check") : ""}</span>
        <div>${label.replace(/`([^`]+)`/g, "<code>$1</code>")}</div></li>`).join("")}</ul>
      ${done ? `<div class="success" role="status"><strong>${icon("check")} Challenge complete</strong>${lesson.takeaway}</div>`
        : `<button class="hint" id="hint" aria-expanded="${showHint}">${icon("bulb")} ${showHint ? "Hide" : "Show"} hint</button>
          ${showHint ? '<div class="answer">Try this command<button id="suggest"></button></div>' : ""}`}
      <div class="moving">
        <button id="prev" class="bordered" aria-label="Previous challenge" ${selected === 0 ? "disabled" : ""}>${icon("back")}</button>
        <button id="next" class="primary">${last ? "Go to sandbox" : "Next challenge"} ${icon("arrow")}</button>
      </div>
    </div>`
  $("choose").onclick = picker
  $("prev").onclick = () => select(selected - 1)
  $("next").onclick = () => select(last ? -1 : selected + 1)
  if (!done) {
    $("hint").onclick = () => {
      showHint = !showHint
      renderCourse()
      $("hint").focus({ preventScroll: true })
    }
    if (showHint) {
      const command = lesson.tasks[next][1]
      $("suggest").textContent = command
      $("suggest").onclick = () => insert(command)
    }
  }
}

function redraw() {
  draw($("canvas"), current().repo, zoom, inspect)
  $("scale").textContent = Math.round(zoom * 100) + "%"
  $("minus").disabled = zoom <= 0.7
  $("plus").disabled = zoom >= 1.4
}

function update() {
  const s = current()
  $("challenges").setAttribute("aria-pressed", String(selected >= 0))
  $("sandbox").setAttribute("aria-pressed", String(selected === -1))
  $("undo").disabled = !s.past.length
  $("redo").disabled = !s.future.length
  $("branch").textContent = "(" + s.repo.current + ")"
  renderCourse()
  redraw()
  store()
}

function log(command, result, error = false) {
  const line = text("div", "", "line")
  if (command) line.append(text("b", "❯ "), document.createTextNode(command))
  if (result) line.append(text("pre", result, error ? "error" : ""))
  const transcript = $("transcript")
  transcript.append(line)
  if (transcript.children.length > 100) transcript.firstElementChild.remove()
  $("screen").scrollTop = $("screen").scrollHeight
}

function select(index) {
  dialog.close()
  selected = index
  if (index >= 0) lastLesson = index
  if (!sessions.has(index)) sessions.set(index, session(start(lessons[index])))
  zoom = $("viewport").clientWidth < 500 ? 0.7 : 1
  showHint = false
  historyIndex = current().log.length
  input.value = ""
  $("transcript").replaceChildren()
  update()
  log("git status", execute(current().repo, "git status").output)
  if (window.innerWidth > 800) input.focus({ preventScroll: true })
}

function change(repo) {
  const s = current()
  s.past.push(s.repo)
  if (s.past.length > 40) s.past.shift()
  s.future = []
  s.repo = repo
  showHint = false
  update()
}

function travel(advance) {
  const s = current()
  const [from, to] = advance ? [s.future, s.past] : [s.past, s.future]
  if (!from.length) return "No more changes in this direction."
  to.push(s.repo)
  s.repo = from.pop()
  showHint = false
  update()
  return execute(s.repo, "git status").output
}

function submit(raw) {
  const command = raw.trim()
  if (!command) return
  const s = current()
  s.log.push(command)
  if (s.log.length > 100) s.log.shift()
  historyIndex = s.log.length
  input.value = ""
  if (command === "help" || command === "?") return guide()
  if (command === "clear") $("transcript").replaceChildren()
  else if (command === "undo" || command === "redo") log(command, travel(command === "redo"))
  else {
    const result = execute(s.repo, command)
    if (result.changed) change(result.repo)
    log(command, result.output, result.error)
  }
  input.focus({ preventScroll: true })
}

$("prompt").onsubmit = event => {
  event.preventDefault()
  submit(input.value)
}
$("screen").onclick = () => {
  if (!window.getSelection().toString()) input.focus()
}
input.onkeydown = event => {
  const log = current().log
  if (["ArrowUp", "ArrowDown"].includes(event.key)) {
    event.preventDefault()
    const delta = event.key === "ArrowUp" ? -1 : 1
    historyIndex = Math.max(0, Math.min(log.length, historyIndex + delta))
    input.value = log[historyIndex] ?? ""
  }
  if (event.key === "Tab" && !event.shiftKey && input.value) {
    const match = commands.find(([line]) => line.startsWith(input.value) && line !== input.value)
    if (match) {
      event.preventDefault()
      input.value = match[0]
    }
  }
}
document.onkeydown = event => {
  if (event.key === "?" && !dialog.open && (event.target !== input || !input.value)) {
    event.preventDefault()
    guide()
  }
}
$("close").onclick = () => dialog.close()
$("guide").onclick = guide
$("challenges").onclick = () => selected >= 0 ? picker() : select(lastLesson)
$("sandbox").onclick = () => select(-1)
$("clear").onclick = () => submit("clear")
$("undo").onclick = () => submit("undo")
$("redo").onclick = () => submit("redo")
$("reset").onclick = () => {
  change(selected === -1 ? sampleRepo() : start(lessons[selected]))
  log("", "Workspace reset. Use Undo to bring back your previous work.")
  submit("git status")
}
$("minus").onclick = () => { zoom = Math.max(0.7, Math.round(zoom * 10 - 1) / 10); redraw() }
$("plus").onclick = () => { zoom = Math.min(1.4, Math.round(zoom * 10 + 1) / 10); redraw() }
$("scale").onclick = () => { zoom = 1; redraw() }
load()
select(selected)
new ResizeObserver(redraw).observe($("viewport"))
