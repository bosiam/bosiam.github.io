---
title: "用 Hugo 搭建技术博客并一键同步微信公众号"
date: 2026-12-04T17:30:00+08:00
draft: false
slug: "hello-blog"
summary: "记录如何用 Hugo + GitHub Pages 搭建极简技术博客，并通过本地一键脚本无损转换排版同步到微信公众号。"
tags: ["Hugo", "GitHub Pages", "微信公众号", "写作工作流"]
categories: ["工程实践"]
---

> 一份标准 Markdown 源码，同时发布到 **GitHub Pages** 和 **微信公众号**，减少重复排版的摩擦，把时间留给思考和写作。

## 为什么选择「一源多发」

技术写作最消耗精力的往往不是写字本身，而是不同平台之间的格式适配：

- 博客需要清晰的目录、代码高亮、SEO 与站内搜索；
- 微信公众号不支持外部样式表，正文不能直接跳转外链，本地图片粘贴也会丢失。

因此，整个博客框架遵循下面这条简洁的发布链路：

![一源多发流程图](./demo-flow.svg)

## 写作规范一览

为了保证文章在 [Hugo 官方文档](https://gohugo.io/documentation/) 规范下正常渲染，同时能无损转为微信排版，日常写作只需遵守三条原则：

1. **使用标准 GFM 语法**：标题、列表、表格、引用块、代码块均用原生 Markdown，不引入自定义前端组件。
2. **图片放同目录**：每篇文章一个独立文件夹，图片使用 `./xxx.png` 相对路径引用。
3. **外链正常写**：写作时直接用标准链接语法（例如参考 [PaperMod 主题仓库](https://github.com/adityatelange/hugo-PaperMod)），转换微信时会自动收集为文末脚注。

| 能力 | GitHub Pages | 微信公众号（转换后） |
| :--- | :--- | :--- |
| 样式方式 | PaperMod 主题 CSS | 全内联 `style` 属性 |
| 外部链接 | 正文直接跳转 | 自动标注上标并生成文末参考链接 |
| 本地图片 | 相对路径静态打包 | 自动重写为 `https://bosiam.github.io/...` |

## 代码块渲染示例

```js
export function publishFlow(postPath) {
  const steps = ["write-markdown", "push-github-pages", "copy-to-wechat"];
  return steps.map((step, index) => `${index + 1}. ${step}`).join("\n");
}
```

行内代码如 `npm run wechat` 也会自动注入醒目的浅灰背景与强调色，粘贴到公众号编辑器后可直接发布。
