import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const PUBLIC_JS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/js');
const cache = new Map();

function loadUmdModule(filename) {
  const fullPath = path.resolve(PUBLIC_JS_DIR, filename);
  if (cache.has(fullPath)) return cache.get(fullPath);
  const mod = { exports: {} };
  const dir = path.dirname(fullPath);
  const localRequire = (spec) => {
    if (!spec.startsWith('.')) throw new Error(`Unsupported require in ${filename}: ${spec}`);
    const resolved = path.resolve(dir, spec.endsWith('.js') ? spec : `${spec}.js`);
    return loadUmdModule(path.relative(PUBLIC_JS_DIR, resolved));
  };
  const fn = vm.compileFunction(fs.readFileSync(fullPath, 'utf8'), ['module', 'exports', 'require', 'globalThis'], { filename: fullPath });
  fn(mod, mod.exports, localRequire, { module: mod, exports: mod.exports, require: localRequire });
  cache.set(fullPath, mod.exports);
  return mod.exports;
}

export const ScoreRules = loadUmdModule('arcaea-score-rules.js');
export const Motion = loadUmdModule('arcaea-motion.js');
export const Components = loadUmdModule('arcaea-components.js');
export default { ScoreRules, Motion, Components };
