// Source candidates only. Never read installed games or extract archives.
import "../harness/launcher-archive-specs.js";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const rows = [];
for (const spec of globalThis.ZeroHArchiveSpecs) {
  const source = "WebAssembly/harness/launcher-archive-specs.js";
  rows.push(["legacy archive", spec.name, source, "", spec.sourceName]);
  for (const entry of spec.requiredEntries) {
    rows.push(["legacy sentinel", entry.replaceAll("\\", "/"), source, "", spec.name]);
  }
}

// Ignore ordinary comments but keep line numbers and quoted paths intact.
function stripComments(text) {
  return text.replace(/"(?:\\.|[^"\\\n])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    token => token.startsWith('"') ? token : token.replace(/[^\n]/g, " "));
}

const tree = "GeneralsMD/Code";
for (const dir of [tree + "/GameEngine/Source", tree + "/GameEngineDevice/Source", "WebAssembly/src"]) {
  const files = await readdir(resolve(root, dir), { recursive: true });
  for (const file of files.sort()) {
    if (!/\.cpp$/i.test(file)) continue;
    const source = dir + "/" + file.replaceAll("\\", "/");
    const text = stripComments(await readFile(resolve(root, source), "latin1"));
    for (const [i, line] of text.split("\n").entries()) {
      const literals = line.matchAll(/"([^"\r\n]+?\.(?:ini|wnd|csf|str|map|w3d|tga|dds|wav|mp3|big|scb|bik|ttf|tbl))"/gi);
      const subsystem = line.match(/initSubsystem\s*\(\s*(\w+)/)?.[1];
      for (const [, raw] of literals) {
        const path = raw.replaceAll("\\\\", "/");
        if (!/^[\w%./ -]+$/.test(path) || /^\.[^/]/.test(path)) continue;
        rows.push([subsystem ? "subsystem literal" : "source candidate", path, source, i + 1, subsystem ?? ""]);
      }
      const directory = subsystem && line.match(/,\s*"([^".]+)"\s*\);/s)?.[1];
      if (directory && directory.includes("\\")) {
        rows.push(["directory scan", directory.replaceAll("\\\\", "/"), source, i + 1, subsystem]);
      }
    }
  }
}
const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
console.log("category,path,source,line,context");
for (const row of rows) console.log(row.map(quote).join(","));
