# AI数据鲸的成长笔记（Hugo + GitHub Pages + 微信公众号双发框架）

> 一份标准 Markdown 源码，同时发布至 **https://bosiam.github.io/** 与 **微信公众号**。

## 目录结构

```text
.
├── .github/workflows/deploy.yml   # 推送 main 分支自动部署 GitHub Pages
├── archetypes/posts/index.md      # Hugo 文章模板
├── content/
│   ├── archives.md                # 归档页
│   ├── search.md                  # 站内搜索页
│   └── posts/
│       └── 2026-12-04-hello-blog/ # Page Bundle：文章与图片同目录
│           ├── index.md
│           └── demo-flow.svg
├── scripts/
│   ├── new-post.mjs               # 一键新建标准文章目录
│   ├── to-wechat.mjs              # 一键转换微信排版 HTML CLI
│   └── wechat-converter.mjs       # Markdown -> 微信内联样式渲染核心
├── tests/                         # 单元测试（node --test）
├── hugo.toml                      # Hugo + PaperMod 站点配置
└── package.json
```

---

## 日常写作与双发流程

### 1. 安装依赖（仅首次）

```bash
npm install
```

### 2. 新建文章

```bash
npm run new -- "文章标题" --slug my-post-slug
```

会在 `content/posts/YYYY-MM-DD-my-post-slug/index.md` 创建标准模板。

**写作规范（确保博客与微信双端无损）：**
- 坚持标准 Markdown（GFM），不使用框架专有短代码或自定义前端组件；
- 文章图片直接放在同目录下，使用相对路径引用（如 `![说明](./diagram.png)`）；
- 外部链接正常使用 `[标题](https://...)`，博客端可直跳，转微信时会自动汇总为文末「参考链接」；
- 发布前将 Frontmatter 中的 `draft: true` 改为 `draft: false`。

### 3. 推送到 GitHub Pages

```bash
git add .
git commit -m "post: add my-post-slug"
git push origin main
```

GitHub Actions 会自动安装 Hugo Extended 与 PaperMod 主题，构建并部署到 `https://bosiam.github.io/`。

### 4. 一键转换并同步到微信公众号

> 建议先 `git push` 让图片部署到 GitHub Pages，再复制到公众号后台（微信会自动拉取公网图片并转存到微信图床）。

```bash
npm run wechat -- content/posts/2026-12-04-hello-blog/index.md
```

- 转换完成后会在 `dist-wechat/<slug>.html` 生成预览页；
- 用浏览器打开该 HTML 文件，点击顶部的 **「复制到微信公众号」** 按钮；
- 回到微信公众号后台编辑器，直接 `Ctrl+V` / `Cmd+V` 粘贴即可。

如果使用自定义图床，可通过 `--image-base` 指定图片前缀：

```bash
npm run wechat -- content/posts/2026-12-04-hello-blog/index.md --image-base https://cdn.example.com/blog
```

---

## 首次部署到 GitHub Pages 配置

1. 在 GitHub 上创建仓库 **`bosiam.github.io`**（与你的用户名一致）。
2. 初始化并推送本地仓库：
   ```bash
   git init -b main
   git add .
   git commit -m "chore: init hugo blog with wechat converter"
   git remote add origin https://github.com/bosiam/bosiam.github.io.git
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
4. 等待 Actions 运行完成，访问 `https://bosiam.github.io/`。

---

## 本地预览博客（可选，在 WSL Ubuntu 中）

```bash
# 安装 Hugo Extended（以 Ubuntu 为例，也可从 GitHub Releases 下载最新版 .deb）
sudo apt update && sudo apt install -y hugo

# 拉取 PaperMod 主题用于本地预览（已加入 .gitignore，不会污染主仓库）
git clone --depth=1 https://github.com/adityatelange/hugo-PaperMod.git themes/PaperMod

# 启动本地开发服务器（含草稿）
hugo server -D
```

---

## 运行单元测试

```bash
npm test
```
