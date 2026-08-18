import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const html = await readFile(resolve(process.cwd(), "static-dist/single.html"), "utf8");
const response = await fetch("https://mcp-on-edge.edgeone.site/mcp-server", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "deploy-html", arguments: { value: html } },
  }),
});

if (!response.ok) throw new Error(`EdgeOne deploy failed: ${response.status}`);
console.log(await response.text());
