import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const projectRoot = process.cwd();
const outputDirectory = path.join(projectRoot, "dist");
const siteOrigin = "https://runchengxie.com";
const linkPattern = /(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const skippedProtocols = /^(?:data|javascript|mailto|tel):/i;
// Independently deployed GitHub Pages sites, not routes built by this repository.
const projectSitePaths = [
  "/research-desk/", "/research-desk-pages/",
  "/a-study-in-small-caps/",
  "/quant-fundamental-research/", "/quant-backtest-engine/",
  "/quant-market-research/", "/quant-factor-observatory/", "/quant-intel-pages/",
  "/quant-market-data-platform/", "/quant-platform/", "/global-market-research/",
];
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(entryPath)));
    else files.push(entryPath);
  }

  return files;
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function candidatePaths(pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return [];
  }

  const relativePath = decodedPath.replace(/^\/+/, "");
  if (relativePath === "") return [path.join(outputDirectory, "index.html")];

  if (decodedPath.endsWith("/")) {
    return [path.join(outputDirectory, relativePath, "index.html")];
  }

  if (path.extname(relativePath)) {
    return [path.join(outputDirectory, relativePath)];
  }

  return [
    path.join(outputDirectory, relativePath, "index.html"),
    path.join(outputDirectory, `${relativePath}.html`),
  ];
}

const allFiles = await walk(outputDirectory);
const htmlFiles = allFiles.filter((file) => file.endsWith(".html"));
let checkedLinks = 0;

for (const htmlFile of htmlFiles) {
  const html = await readFile(htmlFile, "utf8");
  for (const match of html.matchAll(linkPattern)) {
    const rawLink = (match[1] ?? match[2] ?? "").trim();
    if (
      rawLink === "" ||
      rawLink.startsWith("#") ||
      skippedProtocols.test(rawLink)
    ) {
      continue;
    }

    const resolved = new URL(rawLink, siteOrigin);
    if (resolved.origin !== siteOrigin) continue;
    if (projectSitePaths.some((prefix) => resolved.pathname === prefix || resolved.pathname.startsWith(prefix))) continue;

    checkedLinks += 1;
    const candidates = candidatePaths(resolved.pathname);
    const found = (
      await Promise.all(candidates.map((candidate) => exists(candidate)))
    ).some(Boolean);

    if (!found) {
      errors.push(
        `${path.relative(outputDirectory, htmlFile)} -> ${rawLink}: target not found`,
      );
    }
  }
}

const requiredFiles = [
  "index.html",
  "about/index.html",
  "projects/index.html",
  "notes/investment-perspective/index.html",
  "images/site-cover.png",
  "en/index.html",
  "zh/index.html",
  "en/rss.xml",
  "zh/rss.xml",
  "about.html",
  "blog/index.html",
  "blog.html",
  "rss.xml",
  "feed.xml",
  "sitemap.xml",
  "sitemap-index.xml",
  "quant-alternative-data/index.html",
  "quant-alternative-data/business-mix.html",
  "quant-alternative-data/cash-forecast.html",
  "quant-alternative-data/cash.html",
  "quant-alternative-data/changes.html",
  "quant-alternative-data/coverage.html",
  "quant-alternative-data/decade.html",
  "quant-alternative-data/discussion.html",
  "quant-alternative-data/exits.html",
  "quant-alternative-data/galaxy.html",
  "quant-alternative-data/gross-profit.html",
  "quant-alternative-data/growth.html",
  "quant-alternative-data/industry.html",
  "quant-alternative-data/inventory-mix.html",
  "quant-alternative-data/inventory.html",
  "quant-alternative-data/issue.html",
  "quant-alternative-data/jp-ledger.html",
  "quant-alternative-data/jp-reviews.html",
  "quant-alternative-data/kr-cash.html",
  "quant-alternative-data/profit-pairs.html",
  "quant-alternative-data/profit-ranks.html",
  "quant-alternative-data/profit-spreads.html",
  "quant-alternative-data/projects.html",
  "quant-alternative-data/rd-screen.html",
  "quant-alternative-data/rd-selection.html",
  "quant-alternative-data/reading.html",
  "quant-alternative-data/sales.html",
  "quant-alternative-data/spending.html",
  "quant-alternative-data/vintages.html",
];

for (const relativePath of requiredFiles) {
  if (!(await exists(path.join(outputDirectory, relativePath)))) {
    errors.push(`missing required output: ${relativePath}`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Checked ${htmlFiles.length} HTML files and ${checkedLinks} internal links.`,
  );
}
