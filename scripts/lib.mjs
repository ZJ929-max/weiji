import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..");
export const IDEAS_DIR = path.join(ROOT, "ideas");
export const DATA_FILE = path.join(ROOT, "data", "ideas.json");

export const STATUSES = ["seed", "growing", "claimed", "realized", "archived"];
export const REQUIRED = ["number", "slug", "title", "en", "summary", "status", "tags", "created", "updated", "next", "risks", "source", "featured"];
export const SITE_FILES = [
  "index.html", "idea.html", "manifesto.html", "about.html", "404.html",
  "assets/styles.css", "assets/app.js", "assets/idea.js",
  "assets/common.js", "assets/md.js", "assets/config.js",
  "data/ideas.json", "robots.txt", "sitemap.xml", "CITATION.cff", ".nojekyll"
];

function stripQuotes(value) {
  const text = String(value).trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    return text.slice(1, -1);
  }
  return text;
}

export function parseFrontmatter(text) {
  const match = String(text).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { data: {}, body: String(text) };

  const data = {};
  for (const raw of match[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const index = line.indexOf(":");
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();

    if (value.startsWith("[") && value.endsWith("]")) {
      value = value.slice(1, -1).split(",").map((item) => stripQuotes(item.trim())).filter(Boolean);
    } else {
      value = stripQuotes(value);
      if (value === "true") value = true;
      else if (value === "false") value = false;
      else if (key === "number" && /^\d+$/.test(value)) value = Number(value);
    }
    data[key] = value;
  }

  return { data, body: String(text).slice(match[0].length) };
}

export function validateIdea(idea, fileName) {
  const errors = [];
  for (const key of REQUIRED) {
    if (idea[key] === undefined || idea[key] === null || idea[key] === "") {
      errors.push(fileName + ": 缺少字段 " + key);
    }
  }
  if (typeof idea.number !== "number" || !Number.isInteger(idea.number) || idea.number < 1 || idea.number > 999) {
    errors.push(fileName + ": number 必须是 1-999 的整数");
  } else if (!fileName.startsWith(String(idea.number).padStart(3, "0") + "-")) {
    errors.push(fileName + ": 文件名编号与 number 不一致");
  }
  if (typeof idea.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(idea.slug)) {
    errors.push(fileName + ": slug 只能用小写字母、数字和连字符");
  } else {
    const expected = fileName.replace(/^\d{3}-/, "").replace(/\.md$/, "");
    if (idea.slug !== expected) errors.push(fileName + ": slug 与文件名不一致（应为 " + expected + "）");
  }
  if (!/^\d{3}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(fileName)) {
    errors.push(fileName + ": 文件名应为 000-your-slug.md");
  }
  if (typeof idea.title !== "string" || idea.title.length < 1) errors.push(fileName + ": title 不能为空");
  if (typeof idea.en !== "string" || idea.en.length < 1) errors.push(fileName + ": en 不能为空");
  if (typeof idea.summary !== "string" || idea.summary.length < 8 || idea.summary.length > 100) errors.push(fileName + ": summary 应为 8-100 字");
  if (!STATUSES.includes(idea.status)) errors.push(fileName + ": status 必须是 " + STATUSES.join(" / "));
  if (!Array.isArray(idea.tags) || idea.tags.length < 1 || idea.tags.length > 6) errors.push(fileName + ": tags 应为 1-6 个");
  if (typeof idea.next !== "string" || idea.next.length < 8 || idea.next.length > 160) errors.push(fileName + ": next 应为 8-160 字");
  if (!Array.isArray(idea.risks) || idea.risks.length < 1 || idea.risks.length > 6) errors.push(fileName + ": risks 应为 1-6 条");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(idea.created))) errors.push(fileName + ": created 应为 YYYY-MM-DD");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(idea.updated))) errors.push(fileName + ": updated 应为 YYYY-MM-DD");
  if (typeof idea.featured !== "boolean") errors.push(fileName + ": featured 应为 true 或 false");
  if (idea.source === undefined) errors.push(fileName + ": 缺少 source（可以写“未注明”）");
  if (typeof idea.body === "string" && !idea.body.includes("## 一句话")) errors.push(fileName + ": 正文缺少“## 一句话”");
  return errors;
}

export function readIdeas() {
  if (!fs.existsSync(IDEAS_DIR)) {
    return { ideas: [], errors: ["找不到 ideas/ 目录"], files: [] };
  }
  const files = fs.readdirSync(IDEAS_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .sort();

  const ideas = [];
  const errors = [];
  const numbers = new Map();
  const slugs = new Map();

  for (const file of files) {
    const full = path.join(IDEAS_DIR, file);
    const parsed = parseFrontmatter(fs.readFileSync(full, "utf8"));
    const idea = Object.assign({}, parsed.data, { file: "ideas/" + file, body: parsed.body });
    const fileErrors = validateIdea(idea, file);
    errors.push(...fileErrors);

    if (typeof idea.number === "number") {
      if (numbers.has(idea.number)) errors.push(file + ": 编号 " + idea.number + " 与 " + numbers.get(idea.number) + " 重复");
      else numbers.set(idea.number, file);
    }
    if (typeof idea.slug === "string") {
      if (slugs.has(idea.slug)) errors.push(file + ": slug " + idea.slug + " 与 " + slugs.get(idea.slug) + " 重复");
      else slugs.set(idea.slug, file);
    }

    // Normalize the order used by data/ideas.json.
    ideas.push({
      number: idea.number,
      slug: idea.slug,
      title: idea.title,
      en: idea.en,
      summary: idea.summary,
      status: idea.status,
      tags: idea.tags || [],
      created: idea.created,
      updated: idea.updated,
      next: idea.next,
      risks: idea.risks || [],
      file: idea.file,
      source: idea.source || "",
      featured: idea.featured === true,
      body: parsed.body
    });
  }

  ideas.sort((a, b) => (a.number || 0) - (b.number || 0));
  return { ideas, errors, files };
}

export function buildIndex(ideas) {
  const updated = ideas.map((idea) => idea.updated).filter(Boolean).sort().pop() || new Date().toISOString().slice(0, 10);
  return {
    version: 1,
    updated,
    ideas: ideas.map((idea) => ({
      number: idea.number,
      slug: idea.slug,
      title: idea.title,
      en: idea.en,
      summary: idea.summary,
      status: idea.status,
      tags: idea.tags,
      created: idea.created,
      updated: idea.updated,
      next: idea.next,
      risks: idea.risks,
      file: idea.file,
      source: idea.source,
      featured: idea.featured
    }))
  };
}

export function readIndex() {
  if (!fs.existsSync(DATA_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    return { __error: error.message };
  }
}
