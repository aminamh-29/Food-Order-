// Small local preview server. Run with: npm run dev
const http = require("http");
const fs = require("fs");
const path = require("path");

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const PORT = Number(process.env.PORT) || 3000;

http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split("?")[0]); } catch { url = ""; }
  const file = path.join(__dirname, url === "/" ? "index.html" : url);
  const type = TYPES[path.extname(file).toLowerCase()];
  const inside = file.startsWith(__dirname + path.sep);

  fs.readFile(inside && type ? file : "", (err, data) => {
    if (err) return res.writeHead(404).end("Not found");
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }).end(data);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Fried Roll Cafe: http://localhost:${PORT}  (Ctrl+C to stop)`))
  .on("error", e => {
    console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is already in use.` : e.message);
    process.exit(1);
  });
