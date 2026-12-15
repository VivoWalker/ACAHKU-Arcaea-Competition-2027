import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_JS_DIR = path.resolve(__dirname, '../public/js');

const cache = new Map();

function loadUmdModule(filename) {
  const fullPath = path.resolve(PUBLIC_JS_DIR, filename);
  if (cache.has(fullPath)) {
    return cache.get(fullPath);
  }
  const code = fs.readFileSync(fullPath, 'utf8');
  const mod = { exports: {} };
  const dir = path.dirname(fullPath);

  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      let resolved = path.resolve(dir, specifier);
      if (!resolved.endsWith('.js')) resolved += '.js';
      return loadUmdModule(path.relative(PUBLIC_JS_DIR, resolved));
    }
    throw new Error(`Unsupported require inside UMD module ${filename}: ${specifier}`);
  };

  const sandboxGlobal = {
    module: mod,
    exports: mod.exports,
    require: localRequire,
  };

  const fn = vm.compileFunction(
    code,
    ['module', 'exports', 'require', 'globalThis'],
    { filename: fullPath }
  );
  fn(mod, mod.exports, localRequire, sandboxGlobal);
  cache.set(fullPath, mod.exports);
  return mod.exports;
}

export const ScoreRules = loadUmdModule('arcaea-score-rules.js');
export const Motion = loadUmdModule('arcaea-motion.js');
export const Components = loadUmdModule('arcaea-components.js');
export const RulesBriefingData = loadUmdModule('rules-briefing-data.js');
export default { ScoreRules, Motion, Components, RulesBriefingData };
