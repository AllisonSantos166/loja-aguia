#!/usr/bin/env node
/* ============================================================
   Monta deploy/public com os arquivos do site.
   O site é estático: o "build" só copia o que já existe no
   repositório para a pasta que o deploy/manifest.json publica.

   Uso:  node tools/build.js
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "deploy", "public");

const FILES = [
  "index.html",
  "404.html",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest",
  "_headers"
];

const DIRS = ["assets", "pages"];

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else if (entry.isFile()) fs.copyFileSync(src, dst);
  }
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

let count = 0;
for (const file of FILES) {
  const src = path.join(root, file);
  if (!fs.existsSync(src)) {
    console.error("faltando: " + file);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(out, file));
  count += 1;
}

for (const dir of DIRS) {
  const src = path.join(root, dir);
  if (!fs.existsSync(src)) {
    console.error("faltando: " + dir + "/");
    process.exit(1);
  }
  copyDir(src, path.join(out, dir));
}

function total(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    const full = path.join(dir, entry.name);
    return sum + (entry.isDirectory() ? total(full) : fs.statSync(full).size);
  }, 0);
}

const mb = (total(out) / 1024 / 1024).toFixed(1);
console.log("deploy/public pronto — " + count + " arquivos da raiz + assets/ + pages/ (" + mb + " MB)");
