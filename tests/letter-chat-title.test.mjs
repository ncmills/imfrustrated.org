// Renders the real /letter-chat page and looks for a heading a sighted visitor can read.
// Same method as tests/not-found-buttons.test.mjs: compile the page, stand in for its imports, render it.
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
const file = path.join(here, "..", "src", "app", "letter-chat", "page.tsx");
const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
  fileName: "page.tsx",
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
});

const nothing = () => null;
const stubs = {
  react: React,
  "react/jsx-runtime": require("react/jsx-runtime"),
  "next/link": { __esModule: true, default: ({ href, className, children }) => React.createElement("a", { href, className }, children) },
  "next/navigation": { notFound: () => { throw new Error("not found"); } },
  "@/components/ClientSections": { Header: nothing, SiteFooter: nothing },
  "@/lib/imf-chat/flags": { chatEnabled: () => true, letterChatAccess: () => "public" },
  "@/lib/og": { buildOpenGraph: () => ({}) },
  "./copy": { PAGE_NOTICE: "notice", PAUSED_LINE: "paused" },
  "./LetterChat": { LetterChat: nothing },
  "./CoverageBox": { CoverageBox: nothing },
};

test("the letter chat page shows its title", async () => {
  const mod = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    (name) => { if (name in stubs) return stubs[name]; throw new Error(`no stand-in for ${name}`); },
    mod, mod.exports,
  );
  const html = renderToStaticMarkup(await mod.exports.default({ searchParams: Promise.resolve({}) }));
  const headings = [...html.matchAll(/<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/g)]
    .filter(([, , attrs]) => !/class="(?:[^"]*\s)?(?:sr-only|hidden|invisible)(?:\s[^"]*)?"|aria-hidden="true"|\shidden=/.test(attrs))
    .map((m) => m[3].replace(/<[^>]+>/g, ""));
  assert.ok(headings.some((h) => h.includes("Letter chat")), `no visible "Letter chat" heading; visible headings: ${JSON.stringify(headings)}`);
});
