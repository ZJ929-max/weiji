import fs from "node:fs";
import path from "node:path";
import { DATA_FILE, readIdeas, buildIndex } from "./lib.mjs";

const { ideas, errors } = readIdeas();

if (errors.length) {
  console.error("未济 · 无法生成索引，请先修复 frontmatter：\n");
  for (const message of errors) console.error("  ✗ " + message);
  process.exit(1);
}

const index = buildIndex(ideas);
const text = JSON.stringify(index, null, 2) + "\n";

try {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, text, "utf8");
  console.log("未济 · 已写入 data/ideas.json（" + ideas.length + " 条想法，更新于 " + index.updated + "）");
} catch (error) {
  console.error("无法写入 data/ideas.json：" + error.message);
  console.error("如果当前环境限制写入，请把下面的内容保存到 data/ideas.json：\n");
  console.log("<<<FILE data/ideas.json>>>");
  console.log(text);
  process.exit(1);
}
