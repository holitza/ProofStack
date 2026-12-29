import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const fixture = JSON.stringify(
  JSON.parse(read("fixtures/relay.json")),
).replaceAll("<", "\\u003c");
const code =
  read("src/check.mjs").replace("export function check", "function check") +
  "\nconst data = " +
  fixture +
  ";\n" +
  read("src/ui.js");
const html = read("src/template.html").replace("/*BUNDLE*/", () => code);
writeFileSync(new URL("prototype/ProofStack.html", import.meta.url), html);
