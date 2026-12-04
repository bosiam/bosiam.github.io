import test from "node:test";
import assert from "node:assert/strict";
import { buildPostScaffold } from "../scripts/new-post.mjs";

test("buildPostScaffold creates dated Page Bundle path and standard frontmatter", () => {
  const fixedDate = new Date("2026-12-04T09:30:00+08:00");
  const scaffold = buildPostScaffold("My First Post", fixedDate);

  assert.equal(scaffold.slug, "my-first-post");
  assert.equal(scaffold.dirName, "2026-12-04-my-first-post");
  assert.match(scaffold.content, /title: "My First Post"/);
  assert.match(scaffold.content, /slug: "my-first-post"/);
  assert.match(scaffold.content, /draft: true/);
  assert.match(scaffold.content, /summary:/);
});

test("buildPostScaffold supports explicit slug option for Chinese titles", () => {
  const fixedDate = new Date("2026-12-04T09:30:00+08:00");
  const scaffold = buildPostScaffold("深入理解 Go 调度器", fixedDate, "go-scheduler");

  assert.equal(scaffold.slug, "go-scheduler");
  assert.equal(scaffold.dirName, "2026-12-04-go-scheduler");
  assert.match(scaffold.content, /title: "深入理解 Go 调度器"/);
});
