import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, "..");

const entryPath = path.join(PLUGIN_ROOT, "ui", "app.js");
const templatePath = path.join(PLUGIN_ROOT, "ui", "template.html");
const distDir = path.join(PLUGIN_ROOT, "dist");
const outPath = path.join(distDir, "app.html");

const result = buildSync({
  entryPoints: [entryPath],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  write: false,
  minify: false,
});

const bundledJs = result.outputFiles[0].text;
const template = fs.readFileSync(templatePath, "utf8");
const finalHtml = template.replace("/*__APP_JS__*/", () => bundledJs);

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(outPath, finalHtml, "utf8");

const sizeKb = (Buffer.byteLength(finalHtml, "utf8") / 1024).toFixed(1);
console.log(`Built ${outPath} (${sizeKb} KB)`);
