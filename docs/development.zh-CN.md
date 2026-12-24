# 开发与发布

[English](development.md)

## 安装与命令

使用 `package.json` 声明的 Node.js 22.23.4 或更新版本，以及 `pnpm@11.17.0`。以下命令均从仓库根目录执行。

```sh
pnpm install --frozen-lockfile
pnpm dev
script/check
```

`pnpm dev` 默认在 4321 端口启动 Astro。`script/check` 调用 `pnpm run build`，依次执行 Astro/TypeScript 检查、静态构建、旧地址跳转页生成、构建产物检查和 `tests/*.test.mjs`。`pnpm test` 执行同一套构建流程，`pnpm check` 只执行 Astro/TypeScript 检查。

package 脚本使用 POSIX 环境变量赋值语法，Windows 上请在 Git Bash 中运行。文章 frontmatter 和旧地址跳转生成支持 LF 与 CRLF 换行，元数据和网址保持一致。

浏览器检查需要先完成构建，并安装 Chromium：

```sh
pnpm exec playwright install chromium
pnpm run test:browser
```

浏览器脚本会在空闲的本地回环端口启动服务器，使用合成 fixture 检查双语导航、主题、动效、文章和研究面板。构建与浏览器测试不依赖在线研究服务。外部来源是否可用、内容是否准确，需要单独核查。详见[语言维护](i18n.zh-CN.md)和[研究展示契约](research-showcase.md)（英文）。

项目没有单独配置 lint 命令或覆盖率阈值。最低 Node 版本的 CI job 会运行 `pnpm audit --audit-level=high`，阻止 high 和 critical 级别的漏洞通过；较低级别的告警仍会显示在输出中。本地可用 `pnpm audit` 查看完整报告。仅构建成功不能证明依赖安全。

## 内容与路由

首页通过 `home-editorial.css` 控制信息层级：首屏保留一个主要入口，关注方向简化为一行说明，随后展示公开研究、工具列表和文章短摘要。紧凑组件仅在首页启用，项目页与文章目录保留完整信息。旧的关注卡片遮罩动画已移除。

### 首页波浪

首页使用仓库内置的 Enrichr WebGL 粒子波浪，由 `src/lib/home-wave.ts` 适配，通过 `WaveBackground.astro` 渲染，不包含行情数据，也不依赖外部运行时。适配层提供暖色浅色和深色配色及本地化文字，用户主动暂停的选择保存在 `home-wave-paused`。设备像素比上限为 1.8，动画使用 `requestAnimationFrame`，没有单独的帧率上限。页面隐藏、用户暂停或启用减少动态效果时，不调度动画帧；浏览器支持 IntersectionObserver 时，背景离屏也会暂停。减少动态效果模式绘制静态图并隐藏暂停按钮。WebGL 或 JavaScript 不可用时，介绍文字和入口链接仍可使用。`home-wave-browser.mjs` 作为 `test:browser` 的一部分检查渲染和生命周期行为。来源与许可见[共享封面说明](copper-cover.md)（英文）。这些检查不代表实际设备功耗测量。

- `/en/`、`/zh/`：个人介绍、公开成果、精选项目和最新文章
- `/{locale}/projects/`：精选研究、市场风格与 PB/ROE 研究面板，后附项目链接。`/{locale}/projects/#featured-research` 是稳定直链
- `/{locale}/about/`：关注方向、工作方式和 GitHub 入口
- `/{locale}/blog/`：文章列表和对应语言正文
- `/{locale}/notes/investment-perspective/`：保留的投资观点

项目标识与网址维护在 `src/data/projects.ts`，文案维护在 `src/i18n/`，共用页面位于 `src/views/`。研究面板消费经过审查的公开汇总结果，并展示样本和解释边界，不计算新的研究结果。

## 添加文章

在 `src/content/blog/`（中文）和 `src/content/blog-en/`（英文）添加同名文件，文件名采用 `YYYY-MM-DD-slug.md`，例如：

```md
---
title: 文章标题
date: 2026-07-29
categories: [投资, 案例研究]
---

正文。
```

`src/content.config.ts` 要求 `title` 非空、`date` 可转换为日期，且 `categories` 至少包含一个非空条目。`reviewedAt` 可选。双语文章应保留相同的身份、日期、数值含义、限定条件和引用目标。详见[引用规范](article-references.md)（英文）。

## CI 与部署

`.github/workflows/pages.yml` 保留 Astro action 的构建、产物上传及后续 Chromium 检查，并增加独立 job，使用精确的 Node 22.23.4、严格的引擎校验和冻结锁文件执行完整构建、浏览器检查和依赖审计。两个 job 都通过后才能部署，只有 Astro action 的构建会上传部署产物。PR 只构建和测试，不部署。向 `main` 推送和手动运行 workflow 时，后续的 Pages job 可以执行部署。

`dist/`、`.astro/` 和 `node_modules/` 是已忽略的生成目录。不要提交构建产物、凭据、原始研究数据或浏览器诊断文件。源码或文档 PR 本身不能证明线上部署已通过验证。

如果重跑因同一个 workflow run 中存在多个 `github-pages` 产物而失败，请针对同一已审查提交新建 workflow run。确认两个验证 job 均通过，并确认后续部署成功。Astro action 使用固定的产物名，目前没有提供命名参数。重跑 job 可能让同一个 run 保留多个产物。

回退动效测试要求在减少动态效果或禁用 JavaScript 时，标题动画数量为零。失败信息包含浏览器版本、媒体偏好、动画目标和时间参数。此前一次 CI 失败记录了六个动画，同一源码重跑后通过，原因仍待查明。新建运行前请保留首次失败的诊断信息。重新加载检查会等待标题动画事件，并覆盖延迟启动的情况，仍要求事件数量恰好为二。

## 配置文件

`configs/astro.config.ts` 保存 Astro 设置。package 脚本明确传入 `--config`，CI 也调用这些脚本。请使用脚本启动，不直接执行 Astro 命令。`configs/tsconfig.json` 保存 TypeScript 选项和相对于配置文件的包含、排除路径。根目录的 `tsconfig.json` 仅引用它，让编辑器和 Astro 正常识别项目。

浏览器测试入口是 `tests/i18n-browser.mjs`，本项目不使用独立的 Playwright 配置。`package.json` 和 `pnpm-lock.yaml` 留在根目录，方便包管理器和 CI 识别项目。

首页通过 `researchEntrance` 明确选择研究作品，已加入小微盘研究。Quant Platform 继续作为精选基础工具展示。封面的暖色轮廓和装饰性蜡烛短线由前述内置 WebGL renderer 绘制。

项目目录分别说明 Engine 的执行与核算、Platform 的研究与组合风险工具、Runtime 的任务运行，以及 Orchestrator 的流程协调。双语构建测试检查两种语言的仓库链接是否一致。

## 动画回退检查的失败证据

标题回退检查继续要求动画数量为零。失败时，测试会在浏览器关闭前保存原始诊断信息、截图和 Playwright trace。可用 `BROWSER_DIAGNOSTICS_DIR` 指定源码之外的输出目录，未设置时使用按进程区分的临时目录。两个 Node 验证任务都会在 CI 中保留七天失败证据。可用 `pnpm exec playwright show-trace /path/to/fallback.zip` 打开。重跑通过仍不足以确认先前失败的原因。
