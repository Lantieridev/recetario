import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['app.js', 'server.js', 'controllers', 'routes', 'config', 'utils', 'test'];
const files = [];

function collect(entry) {
  const s = statSync(entry);
  if (s.isDirectory()) {
    for (const child of readdirSync(entry)) {
      collect(join(entry, child));
    }
  } else if (entry.endsWith('.js')) {
    files.push(entry);
  }
}

for (const root of roots) {
  try {
    collect(root);
  } catch {
    // skip missing optional directories
  }
}

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax check passed for ${files.length} JS files.`);
