import test from "node:test";
import assert from "node:assert/strict";
import {
  extractBaseUrlFromToml,
  resolvePostSlug,
  rewriteImageUrl,
  convertMarkdownToWeChat,
  buildPreviewDocument,
} from "../scripts/wechat-converter.mjs";

test("extractBaseUrlFromToml parses baseURL with or without trailing slash", () => {
  assert.equal(
    extractBaseUrlFromToml('baseURL = "https://bosiam.github.io/"\ntitle = "Test"'),
    "https://bosiam.github.io"
  );
  assert.equal(
    extractBaseUrlFromToml("baseURL = 'https://bosiam.github.io'"),
    "https://bosiam.github.io"
  );
});

test("resolvePostSlug prefers frontmatter slug and falls back to directory name", () => {
  assert.equal(
    resolvePostSlug({ slug: "custom-slug" }, "content/posts/2026-12-04-hello-blog/index.md"),
    "custom-slug"
  );
  assert.equal(
    resolvePostSlug({}, "content\\posts\\2026-12-04-hello-blog\\index.md"),
    "2026-12-04-hello-blog"
  );
  assert.equal(
    resolvePostSlug({}, "content/posts/standalone-post.md"),
    "standalone-post"
  );
});

test("rewriteImageUrl rewrites relative image paths and preserves absolute URLs", () => {
  const opts = {
    baseUrl: "https://bosiam.github.io",
    slug: "hello-blog",
  };

  assert.equal(
    rewriteImageUrl("./demo-flow.svg", opts),
    "https://bosiam.github.io/posts/hello-blog/demo-flow.svg"
  );
  assert.equal(
    rewriteImageUrl("images/arch.png", opts),
    "https://bosiam.github.io/posts/hello-blog/images/arch.png"
  );
  assert.equal(
    rewriteImageUrl("https://cdn.example.com/a.png", opts),
    "https://cdn.example.com/a.png"
  );
  assert.equal(
    rewriteImageUrl("data:image/png;base64,abc", opts),
    "data:image/png;base64,abc"
  );
  assert.equal(
    rewriteImageUrl("./cover.png", { ...opts, imageBase: "https://img.example.com/blog/" }),
    "https://img.example.com/blog/cover.png"
  );
});

test("convertMarkdownToWeChat converts external links to deduplicated footnotes and keeps anchors", () => {
  const md = `---
title: "测试文章"
summary: "测试摘要"
slug: "demo-post"
---

参考 [Hugo](https://gohugo.io/) 和 [PaperMod](https://github.com/adityatelange/hugo-PaperMod)，再次提到 [Hugo 官网](https://gohugo.io/)，以及 [站内锚点](#section)。

![流程图](./flow.png)

\`\`\`js
const html = "<div class='x'>&</div>";
\`\`\`

\`\`\`unknownlang
plain <text>
\`\`\`
`;

  const result = convertMarkdownToWeChat(md, {
    filePath: "content/posts/2026-12-04-demo/index.md",
    baseUrl: "https://bosiam.github.io",
  });

  assert.equal(result.title, "测试文章");
  assert.equal(result.summary, "测试摘要");
  assert.equal(result.slug, "demo-post");
  assert.equal(result.footnotes.length, 2);
  assert.equal(result.footnotes[0].url, "https://gohugo.io/");
  assert.equal(result.footnotes[1].url, "https://github.com/adityatelange/hugo-PaperMod");

  // External link rendered as underlined text + superscript [1], not raw clickable external <a>
  assert.match(result.articleHtml, /Hugo.*\[1\]/);
  assert.match(result.articleHtml, /PaperMod.*\[2\]/);
  assert.match(result.articleHtml, /参考链接/);

  // Relative image rewritten to public blog URL
  assert.match(
    result.articleHtml,
    /src="https:\/\/bosiam\.github\.io\/posts\/demo-post\/flow\.png"/
  );

  // Code block has inline styles and escaped HTML entities
  assert.match(result.articleHtml, /<pre style="/);
  assert.match(result.articleHtml, /&lt;div/);
  assert.match(result.articleHtml, /plain &lt;text&gt;/);

  // Inline style attributes must not contain nested double quotes
  assert.doesNotMatch(result.articleHtml, /"Helvetica Neue"|"Courier New"/);
});

test("buildPreviewDocument wraps article with copy button and metadata bar", () => {
  const html = buildPreviewDocument({
    title: "示例标题",
    summary: "示例摘要",
    slug: "demo-post",
    articleHtml: "<section><p>正文</p></section>",
    footnotes: [],
  });

  assert.match(html, /复制到微信公众号/);
  assert.match(html, /示例标题/);
  assert.match(html, /示例摘要/);
  assert.match(html, /id="wechat-content"/);
});
