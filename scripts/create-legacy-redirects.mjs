import {
  copyFile,
  readdir,
  readFile,
  mkdir,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { parse } from "yaml";

const projectRoot = process.cwd();
const contentDirectory = path.join(projectRoot, "src", "content", "blog");
const outputDirectory = path.join(projectRoot, "dist");
const frontmatterPattern = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/;
const filenamePattern = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function assertSafeSegment(segment, sourceFile) {
  if (
    typeof segment !== "string" ||
    segment.length === 0 ||
    segment === "." ||
    segment === ".." ||
    segment.includes("/") ||
    segment.includes("\\")
  ) {
    throw new Error(`${sourceFile}: invalid legacy URL segment "${segment}"`);
  }
}

function redirectDocument(target) {
  const safeTarget = escapeHtml(target);

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width">
    <meta http-equiv="refresh" content="0; url=${safeTarget}">
    <link rel="canonical" href="${safeTarget}">
    <title>页面已迁移 · Runcheng</title>
  </head>
  <body>
    <p>页面已迁移。<a href="${safeTarget}">继续阅读</a></p>
  </body>
</html>
`;
}

async function writeRedirect(relativeOutputPath, target) {
  const outputPath = path.join(outputDirectory, relativeOutputPath);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, redirectDocument(target), "utf8");
}

const contentFiles = (await readdir(contentDirectory))
  .filter((filename) => filename.endsWith(".md"))
  .sort();

let redirectCount = 0;

for (const filename of contentFiles) {
  const filenameMatch = filenamePattern.exec(filename);
  if (!filenameMatch) {
    throw new Error(`${filename}: expected YYYY-MM-DD-slug.md`);
  }

  const [, year, month, day, slug] = filenameMatch;
  const source = await readFile(path.join(contentDirectory, filename), "utf8");
  const frontmatterMatch = frontmatterPattern.exec(source);
  if (!frontmatterMatch) {
    throw new Error(`${filename}: missing YAML frontmatter`);
  }

  const frontmatter = parse(frontmatterMatch[1]);
  const categories = frontmatter.categories;
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error(`${filename}: categories must be a non-empty array`);
  }

  for (const category of categories) assertSafeSegment(category, filename);
  assertSafeSegment(slug, filename);

  const legacyPath = path.join(
    ...categories,
    year,
    month,
    day,
    `${slug}.html`,
  );
  await writeRedirect(legacyPath, `/zh/blog/${slug}/`);
  redirectCount += 1;
}

await writeRedirect("about.html", "/zh/about/");
await writeRedirect("blog.html", "/zh/blog/");
redirectCount += 2;

await copyFile(
  path.join(outputDirectory, "sitemap-index.xml"),
  path.join(outputDirectory, "sitemap.xml"),
);

console.log(`Created ${redirectCount} legacy redirect pages.`);

// Project Pages paths do not follow repository renames. Keep published links
// in CVs, article bookmarks and feed readers usable at the account site.
const manuals = [
  "editorial-setup", "magazine", "editorial-sources", "daily-pages",
  "manual-site", "repository-layout",
];
const reader = "https://runchengxie.com/research-desk-pages/";
const manual = "https://runchengxie.com/research-desk/";
await writeRedirect("ai-editorial/index.html", manual);
await writeRedirect("ai-editorial/index.zh-CN/index.html", manual + "index.zh-CN/");
for (const page of manuals) {
  for (const suffix of ["", ".zh-CN"]) {
    const url = page + suffix + "/";
    await writeRedirect("ai-editorial/" + url + "index.html", manual + url);
  }
}
const issues = ["index.html", "zh-CN.html"];
for (const lang of ["en", "zh-CN"]) {
  issues.push("weekly." + lang + ".html", "weekly-2026-11-15." + lang + ".html",
    "export-weekly-2026-11-15." + lang + ".html");
  for (const day of ["2026-11-17", "2026-11-18", "2026-11-19"]) {
    const name = day + "." + lang + ".html";
    issues.push(name, "export-daily-" + name);
    await writeRedirect("ai-editorial/" + name, reader + name);
  }
}
await writeRedirect("ai-editorial/zh-CN.html", reader + "zh-CN.html");
for (const issue of issues) {
  await writeRedirect("ai-editorial-pages/" + issue, reader + issue);
}
const feed = reader + "feed.xml";
for (const old of ["ai-editorial", "ai-editorial-pages"]) {
  await writeFile(path.join(outputDirectory, old, "feed.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Research Desk</title><link>${feed}</link><description>Research Desk RSS</description><item><title>New feed · 新订阅地址</title><link>${feed}</link><guid>${feed}</guid><description>${feed}</description></item></channel></rss>\n`);
}
