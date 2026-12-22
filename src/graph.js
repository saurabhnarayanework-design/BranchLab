import { findCommit, tip } from "./git.js"
import { icon } from "./icons.js"

// Time moves left to right. Reserve the top lane for main's first-parent history.
export function layout(repo) {
  const trunk = new Set()
  let id = repo.branches.main ?? tip(repo)
  while (id) {
    trunk.add(id)
    id = findCommit(repo, id).parents[0]
  }
  const positions = new Map()
  const occupied = new Set()
  for (const commit of repo.commits) {
    const parents = commit.parents.map(parent => positions.get(parent))
    const col = parents.length ? 1 + Math.max(...parents.map(p => p.col)) : 0
    let row = trunk.has(commit.id) ? 0 : Math.max(1, parents[0]?.row ?? 0)
    while (occupied.has(row + "/" + col)) row++
    occupied.add(row + "/" + col)
    positions.set(commit.id, { row, col })
  }
  return positions
}

const inks = ["#684ce5", "#079b83", "#ca6636", "#3e7ebb", "#b53d8c"]

function element(tag, className, label) {
  const node = document.createElement(tag)
  node.className = className
  if (label !== undefined) node.textContent = label
  return node
}

export function draw(canvas, repo, zoom, inspect) {
  const positions = layout(repo)
  const points = [...positions.values()]
  const cols = Math.max(...points.map(p => p.col))
  const rows = Math.max(...points.map(p => p.row))
  const viewport = canvas.parentElement
  const width = Math.max(viewport.clientWidth, (196 + cols * 165) * zoom)
  const height = Math.max(viewport.clientHeight, (rows + 1) * 126 * zoom + 16)
  const dx = Math.min(237 * zoom, (width - 196 * zoom) / Math.max(cols, 1))
  const dy = 126 * zoom
  for (const p of points) {
    p.x = width / 2 + (p.col - cols / 2) * dx
    p.y = height / 2 + (p.row - rows / 2) * dy
    p.ink = inks[p.row % inks.length]
  }
  canvas.style.width = width + "px"
  canvas.style.height = height + "px"
  canvas.replaceChildren()
  const ns = "http://www.w3.org/2000/svg"
  const wires = document.createElementNS(ns, "svg")
  wires.setAttribute("width", width)
  wires.setAttribute("height", height)
  wires.setAttribute("aria-hidden", "true")
  canvas.append(wires)
  for (const commit of repo.commits) {
    const p = positions.get(commit.id)
    for (const parent of commit.parents) {
      const from = positions.get(parent)
      const path = document.createElementNS(ns, "path")
      const middle = (p.x + from.x) / 2
      path.setAttribute("d", `M${from.x} ${from.y} C${middle} ${from.y} ${middle} ${p.y} ${p.x} ${p.y}`)
      path.setAttribute("fill", "none")
      path.setAttribute("stroke", p.row < from.row ? from.ink : p.ink)
      path.setAttribute("stroke-width", 3 * zoom)
      wires.append(path)
    }
    const here = tip(repo) === commit.id
    const branches = Object.keys(repo.branches).filter(name => repo.branches[name] === commit.id)
    const node = element("button", "node" + (here ? " head" : ""))
    node.style.left = p.x + "px"
    node.style.top = p.y + "px"
    node.style.setProperty("--ink", p.ink)
    node.style.transform = `translate(-50%, -50%) scale(${zoom})`
    node.title = [commit.message, ...branches].join(" · ")
    node.setAttribute("aria-label", `Inspect ${commit.id}, ${node.title}${here ? ", HEAD" : ""}`)
    node.onclick = () => inspect(commit, branches)
    if (branches.length) {
      const tags = element("span", "tags")
      if (here) tags.append(element("b", "", "HEAD"))
      const name = element("span", "tag")
      name.innerHTML = icon("graph")
      name.append(element("strong", "", here ? repo.current : branches[0]))
      if (branches.length > 1) {
        const other = branches.find(label => label !== (here ? repo.current : branches[0]))
        const second = branches.length === 2 && other.length + name.textContent.length <= 14
          ? "· " + other : "+" + (branches.length - 1)
        name.append(element("small", "", second))
      }
      tags.append(name)
      node.append(tags)
    }
    node.append(element("span", "dot"), element("code", "", commit.id), element("span", "message", commit.message))
    canvas.append(node)
  }
  const current = positions.get(tip(repo))
  viewport.scrollLeft = current.x - viewport.clientWidth * 0.76
  viewport.scrollTop = current.y - viewport.clientHeight * 0.4
}
