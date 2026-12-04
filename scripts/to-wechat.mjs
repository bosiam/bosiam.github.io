import fs from "node:fs";
import path from "node:path";
import {
  extractBaseUrlFromToml,
  convertMarkdownToWeChat,
  buildPreviewDocument,
} from "./wechat-converter.mjs";

function parseArgs(argv) {
  const args = { input: "", imageBase: "", outDir: "dist-wechat" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--image-base" && argv[i + 1]) {
      args.imageBase = argv[++i];
    } else if (token === "--out" && argv[i + 1]) {
      args.outDir = argv[++i];
    } else if (!token.startsWith("-") && !args.input) {
      args.input = token;
    }
  }
  return args;
}

function main() {
  const { input, imageBase, outDir } = parseArgs(process.argv.slice(2));
  if (!input) {
    console.error("用法: npm run wechat -- <文章路径> [--image-base <图床前缀>] [--out <输出目录>]");
    console.error("示例: npm run wechat -- content/posts/2026-12-04-hello-blog/index.md");
    process.exit(1);
  }

  const inputPath = path.resolve(process.cwd(), input);
  if (!fs.existsSync(inputPath)) {
    console.error(`找不到文章文件: ${inputPath}`);
    process.exit(1);
  }

  let baseUrl = "";
  const hugoConfigPath = path.resolve(process.cwd(), "hugo.toml");
  if (fs.existsSync(hugoConfigPath)) {
    baseUrl = extractBaseUrlFromToml(fs.readFileSync(hugoConfigPath, "utf8"));
  }

  const markdown = fs.readFileSync(inputPath, "utf8");
  const result = convertMarkdownToWeChat(markdown, {
    filePath: input,
    baseUrl,
    imageBase,
  });

  const html = buildPreviewDocument(result);
  const outputDir = path.resolve(process.cwd(), outDir);
  fs.mkdirSync(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, `${result.slug}.html`);
  fs.writeFileSync(outputPath, html, "utf8");

  console.log(`转换完成: ${outputPath}`);
  console.log(`文章标题: ${result.title}`);
  console.log(`外链脚注: ${result.footnotes.length} 条`);
  console.log("用浏览器打开上述 HTML 文件，点击「复制到微信公众号」后直接粘贴即可。");
}

main();
