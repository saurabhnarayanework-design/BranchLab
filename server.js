import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml" }
const assets = new Set(["index.html", "src/mark.svg", "src/hills.svg", "src/style.css",
  "src/app.js", "src/icons.js", "src/graph.js", "src/git.js", "src/lessons.js"])

export function createApp() {
  return createServer(async (request, response) => {
    const path = request.url.split("?")[0]
    const file = path === "/" ? "index.html" : path.slice(1)
    if (!assets.has(file) || !["GET", "HEAD"].includes(request.method)) {
      response.writeHead(404).end("Not found")
      return
    }
    try {
      const content = await readFile(new URL(file, import.meta.url))
      response.writeHead(200, {
        "Content-Type": types[file.split(".").at(-1)] + "; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'"
      })
      response.end(content)
    } catch {
      response.writeHead(500).end("Missing app file")
    }
  })
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT ?? 4173)
  const server = createApp()
  server.on("error", error => {
    console.error(error.code === "EADDRINUSE" ? "Port busy. On Mac try PORT=4174 npm start" : error.message)
    process.exitCode = 1
  })
  server.listen(port, "127.0.0.1", () => console.log(`BranchLab is ready at http://127.0.0.1:${server.address().port}/`))
}
