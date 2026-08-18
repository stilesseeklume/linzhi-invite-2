import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const indexPath = resolve(root, "static-dist/index.html");
let html = await readFile(indexPath, "utf8");

const scriptMatch = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/);
const styleMatch = html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+)">/);

if (!scriptMatch || !styleMatch) throw new Error("Static asset references were not found.");

const assetPaths = [
  "/linzhi-cute-final.webp",
  "/scene-calendar.webp",
  "/scene-food.webp",
  "/scene-movie.webp",
  "/scene-ride.webp",
];

const [script, style, ...images] = await Promise.all([
  readFile(resolve(root, "static-dist", scriptMatch[1]), "utf8"),
  readFile(resolve(root, "static-dist", styleMatch[1]), "utf8"),
  ...assetPaths.map((assetPath) => readFile(resolve(root, "public", assetPath.slice(1)))),
]);

const embeddedScript = assetPaths.reduce((result, assetPath, index) => {
  const dataUrl = `data:image/webp;base64,${images[index].toString("base64")}`;
  return result.replaceAll(assetPath, dataUrl);
}, script);

// Inline assets must not contain raw closing tags: HTML parsers terminate the
// element even when the sequence appears inside a JavaScript string.
const safeScript = embeddedScript.replace(/<\/script/gi, "<" + "\\/" + "script");
const safeStyle = style.replace(/<\/style/gi, "<" + "\\/" + "style");

html = html
  .replace(scriptMatch[0], () => `<script type="module">${safeScript}</script>`)
  .replace(styleMatch[0], () => `<style>${safeStyle}</style>`);

await writeFile(resolve(root, "static-dist/single.html"), html);
