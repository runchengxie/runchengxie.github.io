import type { Locale, MessageKey } from "../i18n";

export const featuredResearchId = "featured-research";
export type FeaturedStudy = "etf" | "ledger" | "report" | "global";
export interface FeaturedResearch {
  id: FeaturedStudy;
  project: string;
  links: { label: MessageKey; url: Record<Locale, string> }[];
}

const github = "https://github.com/runchengxie";
const site = "https://runchengxie.github.io";
const etf = `${site}/quant-market-research/research/asset-implementation/`;
const ledger = `${site}/quant-platform/migration/matched-ledger-comparison`;
const reports = `${site}/quant-intel-pages`;
const markets = `${site}/global-market-research`;
const etfRecord = `${github}/quant-market-research/blob/1f5b1173f9323eb854b4fcf6ab9bbd8f4ac71f57/studies/asset_returns/followup-20261031`;
const ledgerRecord = `${github}/quant-platform/blob/d5426dcb690e763e20e6ee328bfdc17b8c9fc45d/docs/migration/matched-ledger-comparison`;
const reportArchive = `${github}/quant-intel-pages/releases/tag/content-base-30d94e22215cb5f14df2ae4d6f054905910fb2b4561f6fc539c3d5c473f53113`;
const marketsRecord = `${github}/global-market-research/blob/014a4d3870d3e00db8b66775012ae7bbb3a41e15/site/src/data/real-data-study.v1.json`;

export const featuredResearch: FeaturedResearch[] = [
  { id: "etf", project: "quant-market-research", links: [
    { label: "featured.etf.source", url: { en: `${etf}?lang=en-US#asset-etf-reconciliation`, zh: `${etf}?lang=zh-CN#asset-etf-reconciliation` } },
    { label: "featured.record", url: { en: `${etfRecord}.md`, zh: `${etfRecord}.zh-CN.md` } },
  ] },
  { id: "ledger", project: "quant-platform", links: [
    { label: "featured.ledger.source", url: { en: `${ledger}/`, zh: `${ledger}.zh-CN/` } },
    { label: "featured.record", url: { en: `${ledgerRecord}.md`, zh: `${ledgerRecord}.zh-CN.md` } },
  ] },
  { id: "report", project: "quant-intel-pages", links: [
    { label: "featured.report.source", url: { en: `${reports}/en/reports/2026-12-18-evening/`, zh: `${reports}/reports/2026-12-18-evening/` } },
    { label: "featured.report.archive", url: { en: reportArchive, zh: reportArchive } },
  ] },
  { id: "global", project: "global-market-research", links: [
    { label: "featured.global.source", url: { en: `${markets}/docs/project/#research-summary-title`, zh: `${markets}/zh-CN/docs/project/#research-summary-title` } },
    { label: "featured.record", url: { en: marketsRecord, zh: marketsRecord } },
    { label: "featured.global.demo", url: { en: `${markets}/docs/project/#demo`, zh: `${markets}/zh-CN/docs/project/#demo` } },
  ] },
];
