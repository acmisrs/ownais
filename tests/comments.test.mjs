import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findComments, languageOf } from "../tools/lib/comments.mjs";
import { checkSource } from "../tools/check-source.mjs";

const SLASHES = "/".repeat(2);
const OPEN = "/" + "*";
const CLOSE = "*" + "/";
const HASH = "#";
const kinds = (text, language) => findComments(text, language).map((comment) => comment.line);

test("languages are detected by extension", () => {
  assert.equal(languageOf("a/b.mjs"), "script");
  assert.equal(languageOf("a/b.swift"), "c");
  assert.equal(languageOf("a/b.metal"), "c");
  assert.equal(languageOf("a/b.kt"), "c");
  assert.equal(languageOf("a/b.rs"), "c");
  assert.equal(languageOf("a/b.css"), "css");
  assert.equal(languageOf("a/b.html"), "html");
  assert.equal(languageOf("a/b.sh"), "shell");
  assert.equal(languageOf("a/b.md"), null);
});

test("script comments are found and literals are ignored", () => {
  assert.deepEqual(kinds(`const a = 1; ${SLASHES} note\n`, "script"), [1]);
  assert.deepEqual(kinds(`const a = 1;\n${OPEN} block ${CLOSE}\n`, "script"), [2]);
  assert.deepEqual(kinds(`const url = "https:${SLASHES}example.com";\n`, "script"), []);
  assert.deepEqual(kinds(`const t = \`a ${SLASHES} b \${"x"}\`;\n`, "script"), []);
  assert.deepEqual(kinds(`const r = /a\\/b/g; const s = 'q ${OPEN}';\n`, "script"), []);
  assert.deepEqual(kinds(`const d = 4 / 2 / 1;\n`, "script"), []);
});

test("c-family comments in Swift, Metal and Kotlin", () => {
  assert.deepEqual(kinds(`let a = 1 ${SLASHES} note\n`, "c"), [1]);
  assert.deepEqual(kinds(`${SLASHES}${SLASHES.slice(1)} doc\nfunc f() {}\n`, "c"), [1]);
  assert.deepEqual(kinds(`kernel void k() {}\n${OPEN} a ${CLOSE}\n`, "c"), [2]);
  assert.deepEqual(kinds(`let s = "${SLASHES} not a comment"\nlet c = '/'\n`, "c"), []);
  assert.deepEqual(kinds(`let s = """\n${SLASHES} inside multiline\n"""\n`, "c"), []);
});

test("css, html and shell comments", () => {
  assert.deepEqual(kinds(`a { color: red; }\n${OPEN} x ${CLOSE}\n`, "css"), [2]);
  assert.deepEqual(kinds(`a { background: url("https:${SLASHES}x"); }\n`, "css"), []);
  assert.deepEqual(kinds(`<p>a</p>\n<!-- x -->\n`, "html"), [2]);
  assert.deepEqual(kinds(`<script src="a.js"></script>\n`, "html"), []);
  assert.deepEqual(kinds(`${HASH}!/bin/sh\necho "a ${HASH} b" ${HASH} note\n`, "shell"), [2]);
  assert.deepEqual(kinds(`echo \${PWD${HASH}${HASH}*/} '${HASH}' $${HASH}\n`, "shell"), []);
});

test("checkSource reports violations in authored and generated scopes and honours exemptions", () => {
  const root = mkdtempSync(join(tmpdir(), "ownais-source-"));
  try {
    mkdirSync(join(root, "src"));
    mkdirSync(join(root, "out"));
    writeFileSync(join(root, "src/clean.mjs"), "export const a = 1;\n");
    writeFileSync(join(root, "src/dirty.mjs"), `export const a = 1; ${SLASHES} x\n`);
    writeFileSync(join(root, "out/gen.css"), `${OPEN} x ${CLOSE}\n`);
    writeFileSync(join(root, "src/legacy.mjs"), `${SLASHES} license\n`);
    writeFileSync(join(root, "src/readme.md"), `${SLASHES} prose is fine\n`);
    const result = checkSource(root, { authored: ["src"], generated: ["out"], exempt: ["src/legacy.mjs"] });
    assert.equal(result.checked, 3);
    assert.deepEqual(result.violations.map((violation) => violation.split(":")[0]).sort(), ["out/gen.css", "src/dirty.mjs"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
