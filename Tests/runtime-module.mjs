import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

const root = new URL('../', import.meta.url);

// Transpile only the source under test. Resolve real npm dependencies from that source,
// and let callers explicitly replace native APIs and transports without touching globals.
export function loadModule(path, stubs = {}, bindings = {}) {
  const fileName = fileURLToPath(new URL(path, root));
  const localRequire = createRequire(fileName);
  const { outputText } = ts.transpileModule(readFileSync(fileName, 'utf8'), {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const run = compileFunction(outputText, ['require', 'module', 'exports', '__filename', '__dirname'], { filename: fileName, contextExtensions: [bindings] });
  const require = (id) => Object.hasOwn(stubs, id) ? stubs[id] : localRequire(id);
  const module = { exports: {} };
  run(require, module, module.exports, fileName, dirname(fileName));
  return module.exports;
}
