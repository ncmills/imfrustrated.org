import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const here = path.dirname(fileURLToPath(import.meta.url));
const source = readFileSync(path.join(here, "..", "src", "app", "not-found.tsx"), "utf8");

const { outputText } = ts.transpileModule(source, {
  fileName: "not-found.tsx",
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2019,
  },
});

// Load the real component with stand-ins for the app's imports.
function loadNotFound({ chatOn, letterCount }) {
  const stubs = {
    react: React,
    "react/jsx-runtime": require("react/jsx-runtime"),
    "next/link": {
      default: function Link({ href, className, children }) {
        return React.createElement("a", { href, className }, children);
      },
    },
    "@/components/ClientSections": {
      SiteFooter: () => React.createElement("footer", null, "footer"),
    },
    "@/lib/imf-chat/flags": { chatPublic: () => chatOn },
    "@/data/letters": {
      getAllLetters: () => Array.from({ length: letterCount }, (_, i) => ({ slug: `letter-${i}` })),
    },
  };
  const fakeRequire = (id) => {
    if (!(id in stubs)) throw new Error(`unexpected import: ${id}`);
    return stubs[id];
  };
  const exp = {};
  const mod = { exports: exp };
  new Function("require", "module", "exports", outputText)(fakeRequire, mod, exp);
  return mod.exports.default;
}

// Every <a> in the rendered markup, as { href, text }.
function renderLinks(opts) {
  const NotFound = loadNotFound(opts);
  const html = renderToStaticMarkup(React.createElement(NotFound));
  return [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map(([, attrs, text]) => ({
    href: /href="([^"]*)"/.exec(attrs)?.[1],
    text,
  }));
}

test("chat on, 3 letters: three buttons in order with live targets", () => {
  assert.deepEqual(renderLinks({ chatOn: true, letterCount: 3 }), [
    { href: "/", text: "Back to home" },
    { href: "/letter-chat", text: "Start letter chat" },
    { href: "/letters", text: "Browse 3 letters" },
  ]);
});

test("chat on, 12 letters: the count comes from the data", () => {
  assert.deepEqual(renderLinks({ chatOn: true, letterCount: 12 }), [
    { href: "/", text: "Back to home" },
    { href: "/letter-chat", text: "Start letter chat" },
    { href: "/letters", text: "Browse 12 letters" },
  ]);
});

test("chat off, 3 letters: no chat button, browse button stays", () => {
  assert.deepEqual(renderLinks({ chatOn: false, letterCount: 3 }), [
    { href: "/", text: "Back to home" },
    { href: "/letters", text: "Browse 3 letters" },
  ]);
});

test("chat off, 12 letters: no chat button, count follows the data", () => {
  assert.deepEqual(renderLinks({ chatOn: false, letterCount: 12 }), [
    { href: "/", text: "Back to home" },
    { href: "/letters", text: "Browse 12 letters" },
  ]);
});
