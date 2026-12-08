import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateBuiltSite } from "../scripts/verify-build.mjs";

function makeTempPublic(indexHtml, { includeSeoFiles = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hugo-verify-"));
  fs.writeFileSync(path.join(dir, "index.html"), indexHtml, "utf8");
  if (includeSeoFiles) {
    fs.writeFileSync(
      path.join(dir, "googledcd7f39239cc4e3e.html"),
      "google-site-verification: googledcd7f39239cc4e3e.html",
      "utf8"
    );
    fs.writeFileSync(path.join(dir, "robots.txt"), "User-agent: *\nAllow: /\n", "utf8");
    fs.writeFileSync(path.join(dir, "sitemap.xml"), "<urlset></urlset>", "utf8");
  }
  return dir;
}

const VALID_INDEX_HTML = `<!doctype html>
<html>
<head>
  <meta name="description" content="bosiam@163.com 10年以上后端开发经验">
  <script type="application/ld+json">{"@type": "Person", "name": "AI智慧鲸"}</script>
</head>
<body>
  <main>
    <p>联系 <a href="mailto:bosiam@163.com">bosiam@163.com</a></p>
    <p>10年以上后端开发经验</p>
    <h3>Open AB Agent — A/B 实验设计与诊断智能体</h3>
    <h3>Open Data Agent — 企业级大数据 AI Agent 平台</h3>
  </main>
  <footer>
    <span id="vercount_value_site_pv"></span>
    <span id="vercount_value_site_uv"></span>
    <span id="vercount_value_page_pv"></span>
    <script defer src="https://events.vercount.one/js"></script>
  </footer>
</body>
</html>`;

test("validateBuiltSite passes on clean homepage with PV/UV stats and no duplicates", () => {
  const dir = makeTempPublic(VALID_INDEX_HTML);
  try {
    assert.deepEqual(validateBuiltSite(dir), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("validateBuiltSite fails when homepage content is duplicated", () => {
  const duplicated = VALID_INDEX_HTML.replace(
    "</main>",
    "<section><h3>Open AB Agent — A/B 实验设计与诊断智能体</h3></section></main>"
  );
  const dir = makeTempPublic(duplicated);
  try {
    const errors = validateBuiltSite(dir);
    assert.ok(errors.some((e) => e.includes("重复渲染")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("validateBuiltSite fails when deleted demo post still exists", () => {
  const dir = makeTempPublic(VALID_INDEX_HTML);
  fs.mkdirSync(path.join(dir, "posts", "hello-blog"), { recursive: true });
  try {
    const errors = validateBuiltSite(dir);
    assert.ok(errors.some((e) => e.includes("hello-blog")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
