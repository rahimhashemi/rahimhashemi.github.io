import { readdir, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';

const budgets = { javascript: 80 * 1024, css: 60 * 1024, htmlPage: 100 * 1024 };
const totals = { javascript: 0, css: 0, htmlPage: 0 };
let htmlCount = 0;
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) { await inspect(path); continue; }
    if (!entry.isFile()) continue;
    const bytes = (await stat(path)).size;
    switch (extname(path)) {
      case '.js':
      case '.mjs': totals.javascript += bytes; break;
      case '.css': totals.css += bytes; break;
      case '.html': htmlCount++; totals.htmlPage = Math.max(totals.htmlPage, bytes); break;
    }
  }
}
await inspect('dist');
if (!htmlCount) throw new Error('No generated HTML found; run npm run build first.');
for (const [name, bytes] of Object.entries(totals)) {
  console.log(name + ': ' + bytes + ' / ' + budgets[name] + ' bytes (raw)');
  if (bytes > budgets[name]) process.exitCode = 1;
}
