import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const root = resolve("out");
const conf = await readFile("deploy/studio.conf", "utf8");
const policy = conf.match(/add_header Content-Security-Policy "([^"]+)"/)[1];
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ktx2": "image/ktx2",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
};
createServer(async (req, res) => {
  try {
    let url = new URL(req.url, "http://localhost").pathname;
    const file = resolve(
      root,
      "." + url + (url.endsWith("/") ? "index.html" : ""),
    );
    if (!file.startsWith(root + sep)) throw Error();
    const content = await readFile(file);
    res.writeHead(200, {
      "Content-Security-Policy": policy,
      "Content-Type": mime[extname(file)] || "application/octet-stream",
    });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(Number(process.env.PORT || 3271), "127.0.0.1", () =>
  console.log("Studio at http://127.0.0.1:" + (process.env.PORT || 3271)),
);
