import type { Locale } from "../i18n";
import { t, type MessageKey } from "../i18n";
export const projectGroups = ["data", "models", "reports", "trading"] as const;
export type ProjectGroup = typeof projectGroups[number];
export interface Project {
  name: string;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  group: ProjectGroup;
  website?: string;
  featured?: boolean;
  researchEntrance?: MessageKey;
}
export const projects: Project[] = [
  {name: "buffett-research", titleKey: "buffett.title", descriptionKey: "buffett.description", group: "reports", researchEntrance: "home.ask.buffett-research", website: "/buffett/"},
  {name: "a-study-in-small-caps", titleKey: "project.a-study-in-small-caps.title", descriptionKey: "project.a-study-in-small-caps.description", group: "reports", featured: true, researchEntrance: "home.ask.a-study-in-small-caps", website: "https://runchengxie.github.io/a-study-in-small-caps/"},
  {"name": "quant-market-research", "titleKey": "project.quant-market-research.title", "descriptionKey": "project.quant-market-research.description", "group": "reports", "featured": true, researchEntrance: "home.ask.quant-market-research", "website": "https://runchengxie.github.io/quant-market-research/"},
  {"name": "quant-factor-observatory", "titleKey": "project.quant-factor-observatory.title", "descriptionKey": "project.quant-factor-observatory.description", "group": "models", "featured": true, researchEntrance: "home.ask.quant-factor-observatory", "website": "https://runchengxie.github.io/quant-factor-observatory/"},
  {"name": "quant-intel-pages", "titleKey": "project.quant-intel-pages.title", "descriptionKey": "project.quant-intel-pages.description", "group": "reports", "featured": true, researchEntrance: "home.ask.quant-intel-pages", "website": "https://runchengxie.github.io/quant-intel-pages/"},
  {"name": "quant-market-data-platform", "titleKey": "project.quant-market-data-platform.title", "descriptionKey": "project.quant-market-data-platform.description", "group": "data", "featured": true, "website": "https://runchengxie.github.io/quant-market-data-platform/"},
  {"name": "quant-platform", "titleKey": "project.quant-platform.title", "descriptionKey": "project.quant-platform.description", "group": "data", "featured": true, "website": "https://runchengxie.github.io/quant-platform/"},
  {name: "quant-backtest-engine", titleKey: "project.quant-backtest-engine.title", descriptionKey: "project.quant-backtest-engine.description", group: "data", researchEntrance: "home.ask.quant-backtest-engine", website: "https://runchengxie.github.io/quant-backtest-engine/"},
  {"name": "quant-backtest-runtime", "titleKey": "project.quant-backtest-runtime.title", "descriptionKey": "project.quant-backtest-runtime.description", "group": "data"},
  {name: "quant-task-orchestrator", titleKey: "project.quant-task-orchestrator.title", descriptionKey: "project.quant-task-orchestrator.description", group: "data"},
  {"name": "money-trees", "titleKey": "project.money-trees.title", "descriptionKey": "project.money-trees.description", "group": "models"},
  {"name": "quant-deep-learning", "titleKey": "project.quant-deep-learning.title", "descriptionKey": "project.quant-deep-learning.description", "group": "models"},
  {"name": "quant-intel-platform", "titleKey": "project.quant-intel-platform.title", "descriptionKey": "project.quant-intel-platform.description", "group": "reports"},
  {"name": "global-market-research", "titleKey": "project.global-market-research.title", "descriptionKey": "project.global-market-research.description", "group": "trading", "featured": true, "website": "https://runchengxie.github.io/global-market-research/"},
  {"name": "quant-trading-workbench", "titleKey": "project.quant-trading-workbench.title", "descriptionKey": "project.quant-trading-workbench.description", "group": "trading"},
  {"name": "a-share-zoo-garden", "titleKey": "project.a-share-zoo-garden.title", "descriptionKey": "project.a-share-zoo-garden.description", "group": "trading"},
  {"name": "ai-stock-picker", "titleKey": "project.ai-stock-picker.title", "descriptionKey": "project.ai-stock-picker.description", "group": "trading"},
 ];
// The reading order is independent of the project catalogue.
export const researchEntrances = [
  "a-study-in-small-caps",
  "quant-market-research",
  "quant-factor-observatory",
  "quant-intel-pages",
  "quant-backtest-engine",
  "buffett-research",
].map(name => {
  const project = projects.find(p => p.name === name);
  if (!project?.website || !project.researchEntrance) throw new Error("Missing entrance: " + name);
  return project;
});
export const repositoryURL = (name: string) => `https://github.com/runchengxie/${name}`;
export const projectText = (project: Project, locale: Locale) => ({
  title: t(locale, project.titleKey), description: t(locale, project.descriptionKey), group: t(locale, `group.${project.group}`),
});
