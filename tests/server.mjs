// 시험 서버: 진짜 InsideSDK를 받아 ai.daum.net 주소만 가짜 창(layer.html)으로 바꿔 준다.
// 진짜 Daum에는 질문을 보내지 않는다. 실행: node tests/server.mjs → http://localhost:4599/tests/
import http from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 4599);
const LOADER = "https://search1.daumcdn.net/search/statics/moai/inside/latest/inside-loader.js";
const LAYER = "https://ai.daum.net/inside?w=ai";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

const text = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};
const sdkUrl = (await text(LOADER)).match(/https:[^"]+inside-sdk\.js/)[0];
const original = await text(sdkUrl);
if (!original.includes(LAYER)) throw new Error("SDK 안의 창 주소가 바뀌었습니다. LAYER를 고쳐 주세요.");
const sdk = original.replace(LAYER, `http://127.0.0.1:${PORT}/tests/layer.html?w=ai`);

http.createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/sdk.js") return res.writeHead(200, { "content-type": TYPES[".js"] }).end(sdk);
  if (path.endsWith("/")) path += "index.html";
  if (!path.startsWith("/tests/")) path = "/docs" + path; // 공개되는 페이지는 docs에 있다
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT + "/")) return res.writeHead(403).end();
  const body = await readFile(file).catch(() => null);
  if (!body) return res.writeHead(404).end("not found");
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
}).listen(PORT, "127.0.0.1", () => console.log(`${sdkUrl}\nhttp://localhost:${PORT}/tests/`));
