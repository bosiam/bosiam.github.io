import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function formatLocalIsoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const offsetH = pad(Math.floor(Math.abs(offsetMinutes) / 60));
  const offsetM = pad(Math.abs(offsetMinutes) % 60);
  return {
    datePrefix: `${year}-${month}-${day}`,
    isoString: `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetH}:${offsetM}`,
  };
}

function slugify(input) {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "") || "new-post";
}

export function buildPostScaffold(title, date = new Date(), customSlug = "") {
  const { datePrefix, isoString } = formatLocalIsoDate(date);
  const slug = customSlug ? slugify(customSlug) : slugify(title);
  const dirName = `${datePrefix}-${slug}`;
  const safeTitle = String(title).replaceAll('"', '\\"');

  const content = `---
title: "${safeTitle}"
date: ${isoString}
draft: true
slug: "${slug}"
summary: "在这里填写一句话摘要（同时作为博客列表简介与微信公众号摘要参考）"
tags: []
categories: ["技术"]
cover:
  image: ""
  alt: ""
  caption: ""
  relative: true
---

> 一句话引出本文要解决的问题或核心结论。

## 背景

在这里描述问题背景与上下文。

## 核心实现

\`\`\`js
console.log("Hello, Hugo & WeChat!");
\`\`\`

## 总结

- 要点一
- 要点二
`;

  return { slug, dirName, content };
}

function parseArgs(argv) {
  let title = "";
  let slug = "";
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--slug" && argv[i + 1]) {
      slug = argv[++i];
    } else if (!argv[i].startsWith("-") && !title) {
      title = argv[i];
    }
  }
  return { title, slug };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const { title, slug } = parseArgs(process.argv.slice(2));
  if (!title) {
    console.error('用法: npm run new -- "<文章标题>" [--slug <英文slug>]');
    console.error('示例: npm run new -- "深入理解 Go 调度器" --slug go-scheduler');
    process.exit(1);
  }

  const scaffold = buildPostScaffold(title, new Date(), slug);
  const postDir = path.resolve(process.cwd(), "content", "posts", scaffold.dirName);
  const postFile = path.join(postDir, "index.md");

  if (fs.existsSync(postFile)) {
    console.error(`文章已存在: ${postFile}`);
    process.exit(1);
  }

  fs.mkdirSync(postDir, { recursive: true });
  fs.writeFileSync(postFile, scaffold.content, "utf8");
  console.log(`已创建文章: ${postFile}`);
}
