import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  webp: "image/webp",
  jpg: "image/jpeg",
  ico: "image/x-icon",
  png: "image/png",
  xml: "application/xml",
  txt: "text/plain",
};
const port = Number(process.env.PORT || 4173);
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const file = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
    try {
      const data = await readFile(path.join("dist", file));
      res.writeHead(200, {
        "Content-Type":
          types[file.split(".").pop()] || "application/octet-stream",
      });
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(port, "0.0.0.0", () => console.log("PuntoVisible en puerto", port));
