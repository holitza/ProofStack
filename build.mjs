import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const fixture = JSON.stringify(
  JSON.parse(read("fixtures/relay.json")),
).replaceAll("<", "\\u003c");
const code =
  ["src/check.mjs", "src/compare.mjs"]
    .map(file => read(file).replace(/^export function /gm, "function "))
    .join("\n") +
  "\nconst data = " +
  fixture +
  ";\n" +
  read("src/ui.js");
const html = read("src/template.html").replace("/*BUNDLE*/", () => code);
writeFileSync(new URL("prototype/ProofStack.html", import.meta.url), html);
