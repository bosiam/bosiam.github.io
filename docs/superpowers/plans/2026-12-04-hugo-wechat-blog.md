# Hugo 个人技术博客与微信公众号同步框架 Implementation Plan

**Goal:** 搭建基于 Hugo + PaperMod 的 `https://bosiam.github.io/` 个人技术博客骨架，并内置 Node.js 文章创建脚本和本地一键微信公众号排版 HTML 转换器。

**Architecture:** Hugo Extended + PaperMod 负责静态博客生成与 GitHub Actions 自动部署；文章采用 Page Bundle（每篇独立目录 + 同目录图片）与纯标准 Markdown；Node.js ESM 脚本（`scripts/new-post.mjs` 与 `scripts/to-wechat.mjs`）使用 `gray-matter`、`marked`、`highlight.js` 将标准 Markdown 转换为带内联 CSS 样式、代码高亮、外链文末脚注、公网图片 URL 重写的微信专用 HTML 预览页。

**Tech Stack:** Hugo Extended (PaperMod theme), GitHub Actions (GitHub Pages), Node.js ESM (`marked`, `highlight.js`, `gray-matter`), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-04-hugo-wechat-blog-design.md`

## Global Constraints
- 站点 `baseURL`: `https://bosiam.github.io/`
- 文章结构必须为 Hugo Page Bundle：`content/posts/YYYY-MM-DD-<slug>/index.md`
- 转换脚本零全局 CLI 依赖，通过 `npm run wechat -- <path>` 和 `npm run new -- <slug>` 运行
- 输出的微信 HTML 必须全部使用内联 `style` 属性，不依赖外部样式表

## Review Focus
1. 相对图片路径（`./img.png`、`img.png`、`images/a.png`）与已有绝对 URL（`https://...`）混用时，仅重写相对路径，不破坏外链图片。
2. 相同外部链接在文章中多次出现时，脚注应去重并复用编号，或保持编号与文末参考列表严格一致；锚点链接（`#section`）和站内相对链接不强行变成无效外链。
3. 代码块未声明语言或声明未知语言时，优雅降级为纯文本高亮而不抛异常，并正确转义 HTML 实体（`<`、`>`、`&`）。
4. Windows 反斜杠路径（`content\posts\...\index.md`）与 POSIX 路径（`content/posts/.../index.md`）均能正确解析文章 slug 与图片 URL。
5. 文章未显式设置 `slug` 时，从父目录名（去掉 `YYYY-MM-DD-` 前缀或保留目录名）推导合理的输出文件名与 URL 路径。

---

### Task 1: Hugo 站点配置、GitHub Actions 部署与包配置
- Create: `hugo.toml`, `.gitignore`, `.github/workflows/deploy.yml`, `package.json`

### Task 2: 文章模板、功能页面与示例文章
- Create: `archetypes/posts/index.md`, `content/archives.md`, `content/search.md`, `content/posts/2026-12-04-hello-blog/index.md`, `content/posts/2026-12-04-hello-blog/demo-flow.svg`

### Task 3: 核心转换模块与 CLI 脚本（TDD）
- Create: `scripts/wechat-converter.mjs`, `scripts/to-wechat.mjs`, `scripts/new-post.mjs`
- Test: `tests/wechat-converter.test.mjs`, `tests/new-post.test.mjs`

### Task 4: 验证与文档
- Install npm dependencies (`marked`, `highlight.js`, `gray-matter`)
- Run `npm test` and `npm run wechat -- content/posts/2026-12-04-hello-blog/index.md`
- Create: `README.md`
