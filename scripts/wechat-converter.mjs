import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import hljs from "highlight.js";

const STYLES = {
  container:
    "font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Microsoft YaHei', Arial, sans-serif; font-size: 15px; line-height: 1.8; color: #2c3e50; letter-spacing: 0.03em; word-break: break-word;",
  h1: "font-size: 22px; font-weight: 700; color: #0f172a; margin: 28px 0 16px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; line-height: 1.4;",
  h2: "font-size: 18px; font-weight: 700; color: #0f172a; margin: 26px 0 14px; padding-left: 10px; border-left: 4px solid #2563eb; line-height: 1.4;",
  h3: "font-size: 16px; font-weight: 700; color: #1e293b; margin: 20px 0 10px; line-height: 1.4;",
  h4: "font-size: 15px; font-weight: 700; color: #334155; margin: 16px 0 8px; line-height: 1.4;",
  p: "margin: 0 0 16px; line-height: 1.8; color: #2c3e50;",
  strong: "font-weight: 700; color: #0f172a;",
  em: "font-style: italic; color: #334155;",
  blockquote:
    "margin: 16px 0; padding: 12px 16px; background-color: #f8fafc; border-left: 4px solid #2563eb; color: #475569; border-radius: 0 6px 6px 0;",
  ul: "margin: 0 0 16px; padding-left: 22px; list-style-type: disc;",
  ol: "margin: 0 0 16px; padding-left: 22px; list-style-type: decimal;",
  li: "margin: 6px 0; line-height: 1.75; color: #2c3e50;",
  hr: "border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;",
  codespan:
    "font-family: Consolas, Menlo, Monaco, 'Courier New', monospace; font-size: 13.5px; background-color: #f1f5f9; color: #d63384; padding: 2px 5px; border-radius: 4px; margin: 0 2px;",
  pre: "margin: 16px 0; padding: 14px 16px; background-color: #1e293b; color: #e2e8f0; border-radius: 8px; overflow-x: auto; font-family: Consolas, Menlo, Monaco, 'Courier New', monospace; font-size: 13px; line-height: 1.6;",
  code: "font-family: Consolas, Menlo, Monaco, 'Courier New', monospace; font-size: 13px; color: #e2e8f0; background: transparent;",
  table:
    "width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; line-height: 1.6;",
  th: "border: 1px solid #cbd5e1; padding: 8px 12px; background-color: #f8fafc; font-weight: 700; color: #0f172a; text-align: left;",
  td: "border: 1px solid #cbd5e1; padding: 8px 12px; color: #334155;",
  img: "max-width: 100%; height: auto; display: block; margin: 16px auto 8px; border-radius: 6px;",
  figcaption:
    "text-align: center; font-size: 12.5px; color: #64748b; margin: 0 0 16px;",
  linkText: "color: #2563eb; border-bottom: 1px solid #93c5fd;",
  sup: "color: #2563eb; font-size: 11px; margin-left: 2px;",
  footnoteSection:
    "margin-top: 28px; padding-top: 16px; border-top: 1px dashed #cbd5e1;",
  footnoteTitle:
    "font-size: 15px; font-weight: 700; color: #0f172a; margin: 0 0 10px;",
  footnoteItem:
    "font-size: 13px; line-height: 1.6; color: #64748b; margin: 4px 0; word-break: break-all;",
};

const HLJS_INLINE_COLORS = {
  "hljs-comment": "color: #94a3b8; font-style: italic;",
  "hljs-quote": "color: #94a3b8; font-style: italic;",
  "hljs-keyword": "color: #c084fc; font-weight: 600;",
  "hljs-selector-tag": "color: #c084fc; font-weight: 600;",
  "hljs-subst": "color: #e2e8f0;",
  "hljs-number": "color: #fbbf24;",
  "hljs-literal": "color: #fbbf24;",
  "hljs-variable": "color: #fca5a5;",
  "hljs-template-variable": "color: #fca5a5;",
  "hljs-string": "color: #86efac;",
  "hljs-doctag": "color: #86efac;",
  "hljs-title": "color: #60a5fa; font-weight: 600;",
  "hljs-section": "color: #60a5fa; font-weight: 600;",
  "hljs-type": "color: #38bdf8;",
  "hljs-built_in": "color: #38bdf8;",
  "hljs-attr": "color: #7dd3fc;",
  "hljs-attribute": "color: #7dd3fc;",
  "hljs-params": "color: #e2e8f0;",
  "hljs-meta": "color: #f472b6;",
  "hljs-symbol": "color: #fb7185;",
  "hljs-punctuation": "color: #94a3b8;",
};

export function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function extractBaseUrlFromToml(tomlContent = "") {
  const match = tomlContent.match(/^\s*baseURL\s*=\s*["']([^"']+)["']/m);
  if (!match) {
    return "";
  }
  return match[1].replace(/\/+$/, "");
}

export function resolvePostSlug(frontmatter = {}, filePath = "") {
  if (frontmatter && typeof frontmatter.slug === "string" && frontmatter.slug.trim()) {
    return frontmatter.slug.trim().replace(/^\/+|\/+$/g, "");
  }

  const normalized = String(filePath).replaceAll("\\", "/");
  const baseName = path.posix.basename(normalized);
  if (baseName.toLowerCase() === "index.md" || baseName.toLowerCase() === "_index.md") {
    return path.posix.basename(path.posix.dirname(normalized)) || "post";
  }
  return baseName.replace(/\.md$/i, "") || "post";
}

export function rewriteImageUrl(href = "", { baseUrl = "", slug = "", imageBase = "" } = {}) {
  const trimmed = String(href).trim();
  if (!trimmed) {
    return trimmed;
  }

  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const cleanPath = trimmed.replace(/^\.\//, "").replace(/^\/+/, "");
  if (imageBase) {
    const cleanImageBase = imageBase.replace(/\/+$/, "");
    return `${cleanImageBase}/${cleanPath}`;
  }

  if (!baseUrl) {
    return trimmed;
  }

  const cleanBase = baseUrl.replace(/\/+$/, "");
  if (trimmed.startsWith("/")) {
    return `${cleanBase}/${cleanPath}`;
  }

  const cleanSlug = slug.replace(/^\/+|\/+$/g, "");
  return `${cleanBase}/posts/${cleanSlug}/${cleanPath}`;
}

function inlineHighlightClasses(highlightedHtml) {
  return highlightedHtml.replace(/<span class="([^"]+)">/g, (_, classNames) => {
    const classes = classNames.split(/\s+/);
    const matchedStyle = classes
      .map((cls) => HLJS_INLINE_COLORS[cls])
      .filter(Boolean)
      .join(" ");
    if (!matchedStyle) {
      return "<span>";
    }
    return `<span style="${matchedStyle}">`;
  });
}

function highlightCodeBlock(code, lang) {
  const language = (lang || "").trim().toLowerCase();
  if (language && hljs.getLanguage(language)) {
    const highlighted = hljs.highlight(code, { language, ignoreIllegals: true }).value;
    return inlineHighlightClasses(highlighted);
  }
  return escapeHtml(code);
}

export function convertMarkdownToWeChat(
  markdownContent,
  { filePath = "", baseUrl = "", imageBase = "" } = {}
) {
  const parsed = matter(markdownContent);
  const data = parsed.data || {};
  const title = data.title ? String(data.title) : "未命名文章";
  const summary = data.summary ? String(data.summary) : "";
  const slug = resolvePostSlug(data, filePath);

  const footnotes = [];
  const footnoteIndexByUrl = new Map();

  function registerFootnote(url, label) {
    if (footnoteIndexByUrl.has(url)) {
      return footnoteIndexByUrl.get(url);
    }
    const index = footnotes.length + 1;
    footnoteIndexByUrl.set(url, index);
    footnotes.push({ index, url, label });
    return index;
  }

  const markedInstance = new Marked({ gfm: true, breaks: false });

  markedInstance.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const tag = `h${Math.min(Math.max(depth, 1), 4)}`;
        const style = STYLES[tag] || STYLES.h4;
        return `<${tag} style="${style}">${text}</${tag}>\n`;
      },
      paragraph({ tokens }) {
        const text = this.parser.parseInline(tokens);
        return `<p style="${STYLES.p}">${text}</p>\n`;
      },
      strong({ tokens }) {
        return `<strong style="${STYLES.strong}">${this.parser.parseInline(tokens)}</strong>`;
      },
      em({ tokens }) {
        return `<em style="${STYLES.em}">${this.parser.parseInline(tokens)}</em>`;
      },
      blockquote({ tokens }) {
        const body = this.parser.parse(tokens);
        return `<blockquote style="${STYLES.blockquote}">${body}</blockquote>\n`;
      },
      list(token) {
        const tag = token.ordered ? "ol" : "ul";
        const style = token.ordered ? STYLES.ol : STYLES.ul;
        const body = token.items.map((item) => this.listitem(item)).join("");
        return `<${tag} style="${style}">${body}</${tag}>\n`;
      },
      listitem(item) {
        const body = this.parser.parse(item.tokens);
        const compact = body.replace(/^<p style="[^"]*">([\s\S]*)<\/p>\s*$/, "$1");
        return `<li style="${STYLES.li}">${compact}</li>\n`;
      },
      hr() {
        return `<hr style="${STYLES.hr}" />\n`;
      },
      codespan({ text }) {
        return `<code style="${STYLES.codespan}">${escapeHtml(text)}</code>`;
      },
      code({ text, lang }) {
        const highlighted = highlightCodeBlock(text, lang);
        return `<pre style="${STYLES.pre}"><code style="${STYLES.code}">${highlighted}</code></pre>\n`;
      },
      table(token) {
        const headerCells = token.header
          .map((cell) => `<th style="${STYLES.th}">${this.parser.parseInline(cell.tokens)}</th>`)
          .join("");
        const bodyRows = token.rows
          .map((row) => {
            const cells = row
              .map(
                (cell) => `<td style="${STYLES.td}">${this.parser.parseInline(cell.tokens)}</td>`
              )
              .join("");
            return `<tr>${cells}</tr>`;
          })
          .join("\n");
        return `<table style="${STYLES.table}"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>\n`;
      },
      image({ href, text }) {
        const resolvedUrl = rewriteImageUrl(href, { baseUrl, slug, imageBase });
        const altText = escapeHtml(text || "");
        const caption = altText ? `<figcaption style="${STYLES.figcaption}">${altText}</figcaption>` : "";
        return `<figure style="margin: 16px 0;"><img src="${escapeHtml(resolvedUrl)}" alt="${altText}" style="${STYLES.img}" />${caption}</figure>`;
      },
      link({ href, tokens }) {
        const label = this.parser.parseInline(tokens);
        const trimmedHref = String(href || "").trim();
        if (/^https?:\/\//i.test(trimmedHref)) {
          const index = registerFootnote(trimmedHref, label.replace(/<[^>]+>/g, ""));
          return `<span style="${STYLES.linkText}">${label}</span><sup style="${STYLES.sup}">[${index}]</sup>`;
        }
        return `<span style="${STYLES.linkText}">${label}</span>`;
      },
    },
  });

  const bodyHtml = markedInstance.parse(parsed.content || "");

  let footnoteHtml = "";
  if (footnotes.length > 0) {
    const items = footnotes
      .map(
        (fn) =>
          `<p style="${STYLES.footnoteItem}">[${fn.index}] ${escapeHtml(fn.label)}：${escapeHtml(fn.url)}</p>`
      )
      .join("\n");
    footnoteHtml = `<section style="${STYLES.footnoteSection}">\n<p style="${STYLES.footnoteTitle}">参考链接</p>\n${items}\n</section>\n`;
  }

  const articleHtml = `<section style="${STYLES.container}">\n${bodyHtml}${footnoteHtml}</section>`;

  return {
    title,
    summary,
    slug,
    articleHtml,
    footnotes,
  };
}

export function buildPreviewDocument({ title, summary, slug, articleHtml, footnotes }) {
  const safeTitle = escapeHtml(title);
  const safeSummary = escapeHtml(summary);
  const safeSlug = escapeHtml(slug);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>微信排版预览 - ${safeTitle}</title>
  <style>
    body { margin: 0; padding: 24px 16px 64px; background: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; color: #0f172a; }
    .toolbar { max-width: 720px; margin: 0 auto 20px; padding: 16px 20px; background: #ffffff; border-radius: 12px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .meta { flex: 1 1 360px; }
    .meta h1 { margin: 0 0 6px; font-size: 18px; }
    .meta p { margin: 0; font-size: 13px; color: #64748b; }
    .actions { display: flex; gap: 10px; }
    button { border: none; border-radius: 8px; padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; }
    #copy-btn { background: #2563eb; color: #ffffff; }
    #copy-btn:hover { background: #1d4ed8; }
    .canvas { max-width: 680px; margin: 0 auto; padding: 28px 24px; background: #ffffff; border-radius: 12px; box-shadow: 0 2px 12px rgba(15, 23, 42, 0.08); }
    .status { font-size: 13px; color: #059669; margin-top: 6px; min-height: 18px; }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="meta">
      <h1>${safeTitle}</h1>
      <p>Slug: ${safeSlug} · 外链脚注: ${footnotes.length} 条${safeSummary ? ` · 摘要: ${safeSummary}` : ""}</p>
      <div class="status" id="copy-status"></div>
    </div>
    <div class="actions">
      <button id="copy-btn" type="button">复制到微信公众号</button>
    </div>
  </div>
  <main class="canvas">
    <div id="wechat-content">
${articleHtml}
    </div>
  </main>
  <script>
    const copyBtn = document.getElementById("copy-btn");
    const statusEl = document.getElementById("copy-status");
    const contentEl = document.getElementById("wechat-content");

    copyBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const htmlBlob = new Blob([contentEl.innerHTML], { type: "text/html" });
          const textBlob = new Blob([contentEl.innerText], { type: "text/plain" });
          await navigator.clipboard.write([
            new ClipboardItem({ "text/html": htmlBlob, "text/plain": textBlob }),
          ]);
        } else {
          throw new Error("Fallback to execCommand");
        }
        statusEl.textContent = "已复制到剪贴板，请直接粘贴到微信公众号编辑器。";
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(contentEl);
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand("copy");
        selection.removeAllRanges();
        statusEl.textContent = "已通过兼容模式复制，请直接粘贴到微信公众号编辑器。";
      }
    });
  </script>
</body>
</html>
`;
}
