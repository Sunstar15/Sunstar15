import http from "node:http"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve("supabase/migrations")

const server = http.createServer((request, response) => {
  const name = decodeURIComponent(new URL(request.url || "/", "http://127.0.0.1").pathname.slice(1))
  if (!name || name.includes("..") || name.includes("/") || name.includes("\\")) {
    response.writeHead(400)
    response.end("bad request")
    return
  }
  const file = path.join(root, name)
  if (!fs.existsSync(file)) {
    response.writeHead(404)
    response.end("not found")
    return
  }
  response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" })
  fs.createReadStream(file).pipe(response)
})

server.listen(3999, "127.0.0.1", () => {
  console.log("Migration file server listening on http://127.0.0.1:3999")
})
