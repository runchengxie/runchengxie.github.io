import type { Locale, MessageKey } from "../i18n";

export const featuredResearchId = "featured-research";
export type FeaturedStudy = "etf" | "ledger" | "report" | "global";
export interface FeaturedResearch {
  id: FeaturedStudy;
  project: string;
  links: { label: MessageKey; url: Record<Locale, string> }[];
}

const site = "https://runchengxie.github.io";
const etf = `${site}/quant-market-research/research/asset-implementation/`;
const ledger = `${site}/quant-platform/migration/matched-ledger-comparison`;
const reports = `${site}/quant-intel-pages`;
const markets = `${site}/global-market-research`;

export const featuredResearch: FeaturedResearch[] = [
  { id: "etf", project: "quant-market-research", links: [
    { label: "featured.etf.source", url: { en: `${etf}?lang=en-US#asset-etf-reconciliation`, zh: `${etf}?lang=zh-CN#asset-etf-reconciliation` } },
  ] },
  { id: "ledger", project: "quant-platform", links: [
    { label: "featured.ledger.source", url: { en: `${ledger}/`, zh: `${ledger}.zh-CN/` } },
  ] },
  { id: "report", project: "quant-intel-pages", links: [
    { label: "featured.report.source", url: { en: `${reports}/en/reports/2026-12-18-evening/`, zh: `${reports}/reports/2026-12-18-evening/` } },
  ] },
  { id: "global", project: "global-market-research", links: [
    { label: "featured.global.source", url: { en: `${markets}/docs/project/#research-summary-title`, zh: `${markets}/zh-CN/docs/project/#research-summary-title` } },
    { label: "featured.global.demo", url: { en: `${markets}/docs/project/#demo`, zh: `${markets}/zh-CN/docs/project/#demo` } },
  ] },
];
