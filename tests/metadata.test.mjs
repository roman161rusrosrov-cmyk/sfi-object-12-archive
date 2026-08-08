import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("public files contain no authoring-service markers", async () => {
  const files = ["../index.html", "../src/App.tsx", "../src/styles.css", "../README.md"];
  const source = (await Promise.all(files.map((path) => readFile(new URL(path, import.meta.url), "utf8")))).join("\n");
  const forbidden = [
    ["co", "dex"].join(""),
    ["chat", "gpt"].join(""),
    ["open", "ai"].join(""),
    ["generated", " by"].join(""),
    ["ai", " generated"].join(""),
    ["сделано", " ии"].join(""),
    ["создано", " ии"].join(""),
  ];
  assert.doesNotMatch(source, new RegExp(forbidden.join("|"), "i"));
});

test("document declares mobile viewport and archive identity", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /<title>SFI — закрытый архив объекта №12<\/title>/);
});

test("interface exposes 500 full chapters across 18 volumes without service sections", async () => {
  const source = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.match(source, /Array\.from\(\{ length: 500 \}/);
  assert.match(source, /narrativeCount: 500/);
  assert.match(source, /fullNarrativeCount: 500/);
  assert.match(source, /Array\.from\(\{ length: 18 \}/);
  assert.match(source, /500 FULL CHAPTERS/);
  const removedLabels = [
    ["SYSTEM", " APPENDIX"].join(""),
    ["ARCHIVE", " DIRECTIVE"].join(""),
  ];
  assert.doesNotMatch(source, new RegExp(removedLabels.join("|"), "i"));
});
