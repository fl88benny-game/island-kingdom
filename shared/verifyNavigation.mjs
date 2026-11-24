// Standalone check runner. Node.js 24+, no npm install needed.
import { mkdtemp, writeFile, readdir, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
for (const file of (await readdir(root, { recursive: true })).filter(f => /\.(js|mjs)$/.test(f))) {
  const check = spawnSync(process.execPath, ['--check', path.join(root,file)], { encoding: 'utf8' });
  if (check.status) throw new Error(check.stderr);
}
const directory = await mkdtemp(path.join(tmpdir(), 'kingdom-navigation-'));
const modulePath = path.join(directory, 'three.mjs');
try {
  const response = await fetch('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  if (!response.ok) throw new Error(`Three.js download failed: ${response.status}`);
  await writeFile(modulePath, await response.text());
  registerHooks({ resolve(specifier, context, next) {
    return specifier === 'three' ? { url: pathToFileURL(modulePath).href, shortCircuit: true } : next(specifier,context);
  } });
  await import('./navigation.test.mjs');
} finally {
  await unlink(modulePath).catch(error => { if (error.code !== 'ENOENT') throw error; });
  await rmdir(directory);
}
