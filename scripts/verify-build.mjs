import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function countOccurrences(text, needle) {
  if (!needle) return 0;
  return text.split(needle).length - 1;
}

export function validateBuiltSite(publicDir) {
  const errors = [];
  const indexPath = path.join(publicDir, "index.html");

  if (!fs.existsSync(indexPath)) {
    return [`缺少构建产物: ${indexPath}`];
  }

  const html = fs.readFileSync(indexPath, "utf8");

  // 1. 校验首页核心内容存在且未重复渲染（仅检查 <body> 内可见文本，避免 head meta 和 href 属性干扰）
  const bodyMatch = html.match(/<body[\s\S]*<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[0] : html;
  const bodyText = bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ");

  const uniqueMarkers = [
    "Open AB Agent — A/B 实验设计与诊断智能体",
    "Open Data Agent — 企业级大数据 AI Agent 平台",
    "10年以上后端开发经验",
    "bosiam@163.com",
  ];

  for (const marker of uniqueMarkers) {
    const count = countOccurrences(bodyText, marker);
    if (count === 0) {
      errors.push(`首页正文中缺少预期内容: "${marker}"`);
    } else if (count > 1) {
      errors.push(`首页正文中检测到内容重复渲染 (${count} 次): "${marker}"`);
    }
  }

  // 2. 校验 PV/UV 统计脚本与展示节点
  const requiredStatsTokens = [
    "events.vercount.one/js",
    "vercount_value_site_pv",
    "vercount_value_site_uv",
    "vercount_value_page_pv",
  ];
  for (const token of requiredStatsTokens) {
    if (!bodyHtml.includes(token)) {
      errors.push(`首页缺少 PV/UV 统计标记: "${token}"`);
    }
  }

  // 3. 校验已删除的示例文章不再出现在构建产物中
  const deletedPostDir = path.join(publicDir, "posts", "hello-blog");
  if (fs.existsSync(deletedPostDir) || bodyHtml.includes("用 Hugo 搭建技术博客并一键同步微信公众号")) {
    errors.push("构建产物中仍残留已删除的示例文章 (hello-blog)");
  }

  // 4. 校验 SEO 关键产物（Google 验证文件、robots.txt、sitemap.xml、Person JSON-LD）
  const requiredFiles = [
    "googledcd7f39239cc4e3e.html",
    "robots.txt",
    "sitemap.xml",
  ];
  for (const relFile of requiredFiles) {
    if (!fs.existsSync(path.join(publicDir, relFile))) {
      errors.push(`缺少 SEO 关键文件: "${relFile}"`);
    }
  }
  if (!html.includes('"@type": "Person"') && !html.includes('"@type":"Person"')) {
    errors.push('首页缺少 Person 结构化数据 (JSON-LD)');
  }

  return errors;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const targetDir = path.resolve(process.cwd(), process.argv[2] || "public");
  const errors = validateBuiltSite(targetDir);
  if (errors.length > 0) {
    console.error("发布前构建产物校验失败:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(`发布前构建产物校验通过: ${targetDir}`);
}
