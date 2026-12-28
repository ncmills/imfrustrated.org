// Renders the real home page and checks its one H1. Same method as tests/not-found-buttons.test.mjs.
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
const file = path.join(here, "..", "src", "app", "page.tsx");
const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
  fileName: "page.tsx",
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
});

const box = ({ children }) => React.createElement("div", null, children);
const nothing = () => null;

function h1s(chatOn) {
  const stubs = {
    react: React,
    "react/jsx-runtime": require("react/jsx-runtime"),
    "next/link": { __esModule: true, default: ({ href, children }) => React.createElement("a", { href }, children) },
    "@/components/ClientSections": { Header: nothing, TrackedCtaLink: box, Reveal: box, Interactions: nothing, SiteFooter: nothing },
    "@/lib/imf-chat/flags": { chatPublic: () => chatOn },
    "@/data/letters": { getAllLetters: () => [], getAvailableCategories: () => [], getLetter: () => undefined, getLettersByCategory: () => [] },
    "@/data/parking": { getAllParkingCities: () => [] },
    "@/data/testimonials": { homeTestimonials: [] },
  };
  const mod = { exports: {} };
  new Function("require", "module", "exports", outputText)((id) => {
    if (!(id in stubs)) throw new Error(`unexpected import: ${id}`);
    return stubs[id];
  }, mod, mod.exports);
  const html = renderToStaticMarkup(React.createElement(mod.exports.default));
  return [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
}

for (const chatOn of [true, false]) {
  test(`home has one H1 with the approved words, chat ${chatOn ? "on" : "off"}`, () => {
    assert.deepEqual(h1s(chatOn), ["Write your own dispute letter, step by step."]);
  });
}
