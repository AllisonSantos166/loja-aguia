#!/usr/bin/env node
/* ============================================================
   Confere o HTML do site antes de publicar:
   - links e imagens internos que apontam para arquivo inexistente
   - âncoras (#secao) que não existem na página
   - id repetido na mesma página

   Uso:  node tools/check-links.js
   Sai com código 1 se encontrar problema.
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const problems = [];

// caminhos gerados pela hospedagem, não são arquivos do repositório
const PLATFORM_PATHS = ["/_vercel/"];

function htmlFiles() {
  const list = ["index.html", "404.html"];
  const pages = path.join(root, "pages");
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".html")) list.push(path.relative(root, full));
    }
  })(pages);
  return list;
}

function exists(urlPath) {
  const clean = decodeURIComponent(urlPath.replace(/[?#].*$/, ""));
  const target = path.join(root, clean.replace(/^\//, ""));
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(target + ".html")) return true;
  if (fs.existsSync(path.join(target, "index.html"))) return true;
  return false;
}

function idsIn(html) {
  const ids = new Set();
  const re = /\sid="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) ids.add(m[1]);
  return ids;
}

for (const file of htmlFiles()) {
  const full = path.join(root, file);
  const html = fs.readFileSync(full, "utf8");
  const ownIds = idsIn(html);

  const dupes = new Set();
  const seen = new Set();
  const reId = /\sid="([^"]+)"/g;
  let mId;
  while ((mId = reId.exec(html))) {
    if (seen.has(mId[1])) dupes.add(mId[1]);
    seen.add(mId[1]);
  }
  dupes.forEach((id) => problems.push(file + ": id repetido #" + id));

  const attr = /(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = attr.exec(html))) {
    const url = m[1].trim();
    if (!url || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(url)) continue;

    if (url.startsWith("#")) {
      const anchor = url.slice(1);
      if (anchor && !ownIds.has(anchor)) problems.push(file + ": âncora inexistente " + url);
      continue;
    }

    if (url.startsWith("/")) {
      if (PLATFORM_PATHS.some((p) => url.startsWith(p))) continue;
      if (!exists(url)) problems.push(file + ": arquivo não encontrado " + url);
      continue;
    }

    // relativo: resolve a partir da pasta do arquivo
    const base = path.dirname(full);
    const rel = path.join(base, url.replace(/[?#].*$/, ""));
    if (!fs.existsSync(rel) && !fs.existsSync(rel + ".html")) {
      problems.push(file + ": arquivo não encontrado " + url);
    }
  }

  // srcset (imagens responsivas)
  const srcset = /srcset="([^"]+)"/g;
  while ((m = srcset.exec(html))) {
    m[1].split(",").forEach((part) => {
      const src = part.trim().split(/\s+/)[0];
      if (!src || /^https?:/i.test(src)) return;
      const target = src.startsWith("/")
        ? path.join(root, src.slice(1))
        : path.join(path.dirname(full), src);
      if (!fs.existsSync(target)) problems.push(file + ": srcset não encontrado " + src);
    });
  }
}

if (problems.length) {
  console.error(problems.length + " problema(s):");
  problems.forEach((p) => console.error("  - " + p));
  process.exit(1);
}

console.log("Links, imagens e âncoras OK em " + htmlFiles().length + " páginas.");
