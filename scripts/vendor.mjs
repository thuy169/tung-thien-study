// Copies the browser libraries the client needs into client/vendor so the client folder is
// self-contained (works when served by the server AND when bundled inside the Electron .exe).
import { cp, rm, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = path.join(root, 'node_modules');
const out = path.join(root, 'client', 'vendor');

async function exists(p) { try { await access(p); return true; } catch { return false; } }

if (!(await exists(path.join(nm, 'three')))) {
  console.log('[vendor] three chưa được cài (chế độ chỉ chạy server) — bỏ qua.');
  process.exit(0);
}
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(nm, 'three', 'build', 'three.module.js'), path.join(out, 'three', 'three.module.js'));
await cp(path.join(nm, 'three', 'build', 'three.core.js'), path.join(out, 'three', 'three.core.js')).catch(() => {});
for (const dir of ['objects', 'postprocessing', 'shaders', 'utils', 'math', 'environments']) {
  await cp(path.join(nm, 'three', 'examples', 'jsm', dir), path.join(out, 'three', 'addons', dir), { recursive: true });
}
await cp(path.join(nm, 'katex', 'dist', 'katex.mjs'), path.join(out, 'katex', 'katex.mjs'));
await cp(path.join(nm, 'katex', 'dist', 'katex.min.css'), path.join(out, 'katex', 'katex.min.css'));
await cp(path.join(nm, 'katex', 'dist', 'fonts'), path.join(out, 'katex', 'fonts'), { recursive: true });
console.log('[vendor] Đã chép three + katex vào client/vendor');
