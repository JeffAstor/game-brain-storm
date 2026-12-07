/**
 * Files under assets/ whose path and file name never appear in js, json, css, html or md.
 * Board tiles baked into the location JPEGs are expected to show up here.
 *   node tools/unused-assets.mjs
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'source') continue;
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function textOf(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'assets') continue;
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) textOf(p, acc);
    else if (/\.(js|mjs|json|css|html|md)$/.test(name)) acc.push(readFileSync(p, 'utf8'));
  }
  return acc;
}

const files = walk(path.join(root, 'assets'));
const blob = textOf(root).join('\n');
const unused = files.filter(p => {
  const rel = path.relative(root, p).split(path.sep).join('/');
  const base = path.basename(p);
  return !blob.includes(rel) && !blob.includes(base);
});
console.log('unused files', unused.length, 'of', files.length);
for (const p of unused) console.log(path.relative(root, p));
