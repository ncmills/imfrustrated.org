// Bundles a real TypeScript/TSX entry, its local imports and its node_modules dependencies into one
// CommonJS-style script. The same script runs in Node (loadInNode) or in a browser (browserScript).
// Uses only the typescript and react packages the site already installs. Next.js imports are replaced
// by the stubs the caller passes in; everything else is the real code.
import { createRequire, builtinModules } from "node:module";
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const rootRequire = createRequire(path.join(rootDir, "package.json"));
const ts = rootRequire("typescript");
const SRC = path.join(rootDir, "src");
const BUILTINS = new Set(builtinModules.map((m) => m.replace(/^node:/, "")));

function resolveLocal(spec, fromFile) {
  let base = null;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else if (path.isAbsolute(spec)) base = spec;
  if (!base) return null;
  const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, "index.ts"), path.join(base, "index.tsx")];
  const hit = candidates.find((c) => existsSync(c) && statSync(c).isFile());
  if (!hit) throw new Error(`ts-bundle: cannot resolve "${spec}" from ${fromFile}`);
  return hit;
}

// Compile one graph. stubs: { "next/link": "<CommonJS source>", ... }. entry: absolute file path or a stub key.
export function buildBundle({ entry, stubs = {} }) {
  const defs = new Map();
  const queue = [];
  const idFor = (spec, fromFile) => {
    if (Object.prototype.hasOwnProperty.call(stubs, spec)) {
      const id = `stub:${spec}`;
      if (!defs.has(id)) queue.push({ id, source: stubs[spec], file: rootDir + "/package.json" });
      return id;
    }
    const bare = spec.replace(/^node:/, "");
    if (BUILTINS.has(bare)) return `builtin:${bare}`;
    const local = resolveLocal(spec, fromFile);
    const file = local ?? createRequire(fromFile).resolve(spec);
    if (!defs.has(file)) queue.push({ id: file, file });
    return file;
  };
  const entryId = idFor(entry, path.join(rootDir, "package.json"));
  while (queue.length) {
    const { id, source, file } = queue.shift();
    if (defs.has(id)) continue;
    let code = source ?? readFileSync(id, "utf8");
    if (source === undefined && /\.tsx?$/.test(id)) {
      code = ts.transpileModule(code, {
        fileName: id,
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
      }).outputText;
    }
    const deps = {};
    for (const m of code.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)) {
      if (!(m[1] in deps)) deps[m[1]] = idFor(m[1], source === undefined ? id : file);
    }
    defs.set(id, { deps, code });
  }
  return { entryId, defs };
}

function runtimeSource({ entryId, defs }) {
  const body = [...defs].map(
    ([id, d]) =>
      `${JSON.stringify(id)}: { deps: ${JSON.stringify(d.deps)}, fn: function (module, exports, require) {\n${d.code}\n} }`,
  );
  return `(function (nativeRequire) {
  var process = { env: { NODE_ENV: "development" } };
  var defs = {\n${body.join(",\n")}\n};
  var cache = {};
  function load(id) {
    if (id.indexOf("builtin:") === 0) return nativeRequire(id.slice(8));
    if (cache[id]) return cache[id].exports;
    var d = defs[id];
    if (!d) throw new Error("ts-bundle: missing module " + id);
    var module = { exports: {} };
    cache[id] = module;
    d.fn(module, module.exports, function (spec) { return load(d.deps[spec]); });
    return module.exports;
  }
  return function (entry) { return load(entry); };
})`;
}

// Node: run the bundle in this process and return the entry's exports.
export function loadInNode(opts) {
  const graph = buildBundle(opts);
  const nodeRequire = createRequire(import.meta.url);
  const factory = vm.runInThisContext(runtimeSource(graph), { filename: "ts-bundle.js" });
  const run = factory((name) => nodeRequire(name));
  return run(graph.entryId);
}

// Browser: a classic script that runs the entry on load. Builtins are not available in a page.
export function browserScript(opts) {
  const graph = buildBundle(opts);
  return `var __tsBundleRun = ${runtimeSource(graph)}(function () { throw new Error("ts-bundle: no Node builtins in a page"); });\n__tsBundleRun(${JSON.stringify(graph.entryId)});`;
}
