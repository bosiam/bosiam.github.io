# Hugo 个人技术博客与微信公众号同步框架设计

## 1. 目标与背景

构建一个基于 **Hugo** 的个人技术博客项目骨架，实现**「一份标准 Markdown 源码，双端发布」**：
- **GitHub Pages**：`git push` 后由 GitHub Actions 自动构建并部署静态博客站点。
- **微信公众号**：通过本地一键命令将文章转换为微信兼容的内联样式 HTML，在浏览器中预览并一键复制粘贴到公众号后台，无需配置公众号开发者 API。

## 2. 目标、非目标与约束

### 目标
- **纯标准 Markdown 写作规范**：文章采用 Hugo Page Bundle 结构（每篇文章一个文件夹，图片与 `index.md` 同目录），统一 Frontmatter 字段同时满足博客展示与公众号元信息需求。
- **开箱即用的博客站点**：基于 Hugo Extended + PaperMod 主题，内置搜索、归档、标签、代码高亮、目录（TOC）、深浅色切换。
- **GitHub Pages 自动部署**：提供 `.github/workflows/deploy.yml`，推送到 `main` 分支即自动构建发布。
- **本地一键微信排版转换**：提供 Node.js 脚本（Windows / WSL 均直接可运行），自动完成：
  1. 去除 Frontmatter，保留标题、摘要与正文结构；
  2. 将本地相对图片路径自动重写为可公网访问的博客完整 URL（基于 `hugo.toml` 的 `baseURL` 和文章路径，或命令行指定图片前缀）；
  3. 自动将正文外部超链接转为**文末参考链接（脚注）**；
  4. 为标题、段落、引用块、列表、表格、行内代码、代码块（带语法高亮）注入**微信公众号兼容的内联 CSS 样式**；
  5. 输出带「一键复制到微信公众号」按钮的本地 HTML 预览页（写入 `dist-wechat/<slug>.html`），打开点击即可直接粘贴到公众号编辑器。

### 非目标
- 不接入微信公众号草稿箱 API（避免个人订阅号权限限制与 IP 白名单维护成本）。
- 不内置第三方图床上传工具（默认以 GitHub Pages 静态资源作为图片源，同时允许通过参数覆盖图片域名，保留接入图床的扩展口）。
- 不引入自定义前端组件或 MDX 语法（防止破坏微信兼容性）。

### 约束
- 转换工具使用 Node.js 实现（当前环境已安装 Node.js），零全局 CLI 依赖，通过 `npm run wechat -- <文章路径>` 直接运行。
- 主题通过 GitHub Actions + `git submodule`（或 Hugo Modules）管理，不将完整主题源码硬拷贝进业务仓库，保持仓库清爽。

## 3. 方案对比与决策

| 方案 | 特点 | 权衡 | 决策 |
| :--- | :--- | :--- | :--- |
| **Hugo + PaperMod** | 纯标准 Markdown、Page Bundle 管理文章与图片、编译极快、无重前端依赖 | 主题模板为 Go template | **已选定** |
| Hexo + NexT/Fluid | 中文生态老牌、插件多 | Node 依赖较重、插件偶有冲突 | 放弃 |
| Astro + AstroPaper | 现代前端体验好、Schema 校验强 | 需克制不用 MDX 组件 | 放弃 |

- **微信同步方式**：用户选定**本地一键生成微信排版 HTML → 浏览器一键复制粘贴到公众号**。

## 4. 目录结构与核心设计

```text
github-pages/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自动构建与部署（Hugo Extended）
├── archetypes/
│   └── posts/
│       └── index.md            # 文章标准模板（含博客与公众号通用 Frontmatter）
├── content/
│   ├── archives.md             # 归档页
│   ├── search.md               # 站内搜索页
│   └── posts/
│       └── 2026-12-04-hello-blog/
│           └── index.md        # 示例文章（展示代码块、表格、引用、外链、图片规范）
├── scripts/
│   ├── new-post.mjs            # 创建标准文章目录的快捷脚本（不强依赖本地安装 hugo）
│   └── to-wechat.mjs           # 核心：Markdown -> 微信内联样式 HTML 转换器
├── hugo.toml                   # Hugo + PaperMod 核心配置
├── package.json                # npm scripts（wechat、new、test）与转换器依赖
├── .gitignore                  # 忽略 public/、resources/、dist-wechat/、node_modules/
└── README.md                   # 写作规范、GitHub Pages 配置与公众号同步操作指南
```

### 文章 Frontmatter 规范（我的建议）
```yaml
---
title: "文章标题"
date: 2026-12-04T17:30:00+08:00
draft: false
summary: "一句话摘要，同时作为博客列表简介与公众号摘要参考"
tags: ["技术", "Hugo"]
categories: ["随笔"]
slug: "hello-blog"
cover:
  image: "cover.png"
  alt: "封面图说明"
  relative: true
---
```

### 微信转换器工作流（`npm run wechat -- content/posts/<dir>/index.md`）
1. 读取目标 Markdown 与 `hugo.toml` 中的 `baseURL`；
2. 解析 Frontmatter，使用标准 GFM 解析器（`marked`）+ 代码高亮（`highlight.js`）渲染正文；
3. 拦截所有外部链接，在正文标注上标编号 `[1]`，并在文末自动生成「参考链接」区块；
4. 重写相对图片路径为 `<baseURL>/posts/<slug>/<image>`（支持 `--image-base <url>` 覆盖）；
5. 将排版样式（字体、行高、配色、代码块 Mac 风格头部、引用块左边框、表格边框）全部内联到标签 `style` 属性中；
6. 生成独立可打开的 HTML 文件到 `dist-wechat/<slug>.html`，页面顶部提供「复制到公众号」按钮（复制富文本剪贴板，不把按钮自身复制进去），并在底部展示文章摘要方便顺手复制。
7. 提供单元测试验证外链脚注转换、图片路径重写、代码块高亮和内联样式输出。

## 5. 待实现事项
1. 初始化项目配置文件（`hugo.toml`、`package.json`、`.gitignore`、`.github/workflows/deploy.yml`）；
2. 创建内容模板与示例文章（`archetypes/`、`content/archives.md`、`content/search.md`、示例文章）；
3. 实现 `scripts/new-post.mjs` 与 `scripts/to-wechat.mjs`（含单元测试）；
4. 编写 `README.md` 说明本地预览（WSL 安装 Hugo）、GitHub Pages 启用步骤和公众号发布流程。
