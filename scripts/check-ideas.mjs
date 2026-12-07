import fs from "node:fs";
import path from "node:path";
import { ROOT, SITE_FILES, readIdeas, buildIndex, readIndex } from "./lib.mjs";

const failures = [];

function fail(message) {
  failures.push(message);
}

function relativeExists(file) {
  return fs.existsSync(path.join(ROOT, file));
}

const { ideas, errors, files } = readIdeas();
errors.forEach(fail);

if (!ideas.length) fail("ideas/ 里没有可用的想法文件");

// The metadata index must be generated from the Markdown frontmatter.
const generated = buildIndex(ideas);
const current = readIndex();
if (!current) {
  fail("缺少 data/ideas.json；运行 node scripts/sync-ideas.mjs");
} else if (current.__error) {
  fail("data/ideas.json 不是合法 JSON：" + current.__error);
} else if (JSON.stringify(current, null, 2) !== JSON.stringify(generated, null, 2)) {
  fail("data/ideas.json 与 Markdown frontmatter 不同步；运行 node scripts/sync-ideas.mjs");
}

// Basic repo integrity.
for (const file of SITE_FILES) {
  if (!relativeExists(file)) fail("缺少站点文件：" + file);
}

// Check local links inside idea files (they are rendered at the repo root).
for (const idea of ideas) {
  const links = [...String(idea.body).matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]);
  for (const link of links) {
    if (/^(https?:|mailto:|#)/i.test(link)) continue;
    const clean = link.split("#")[0].split("?")[0];
    if (!clean) continue;
    // Idea pages are rendered at the repo root, but the raw Markdown lives in
    // ideas/; accept both root-relative and ../-relative local links.
    const target = clean.startsWith("../")
      ? path.resolve(ROOT, "ideas", clean)
      : path.resolve(ROOT, clean);
    if (!fs.existsSync(target)) fail(idea.file + ": 链接目标不存在：" + link);
  }
}

if (failures.length) {
  console.error("未济 · 检查未通过\n");
  for (const message of failures) console.error("  ✗ " + message);
  console.error("\n共 " + failures.length + " 个问题。");
  process.exit(1);
}

console.log("未济 · 检查通过");
console.log("  " + files.length + " 个想法文件，索引与 frontmatter 一致。");
for (const idea of ideas) {
  const chars = String(idea.body).replace(/\s+/g, "").length;
  console.log("  #" + String(idea.number).padStart(3, "0") + "  " + idea.status.padEnd(8) + "  " + idea.title + "  (" + chars + " 字)");
}
console.log("  站点文件 " + SITE_FILES.length + " 个，齐全。");
