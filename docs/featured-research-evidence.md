# Featured research evidence / 精选研究证据记录

Checked on 2026-12-24 against public pages and public repositories. Results were read, not rerun.
核查日期 2026-12-24，只使用公开页面和公开仓库。核对的是已发布结果，没有重新运行研究。

| Case / 案例 | Claim checked / 核对内容 | Fixed public source / 固定公开来源 | Not established / 未能证明 |
| --- | --- | --- | --- |
| ETF comparison / ETF 对照 | 510300: 5.43% NAV, 6.03% reference. 512100: 2.49% NAV, 0.16% reference. 108 month-end levels, 107 returns.<br>510300 净值 5.43%，参考 6.03%。512100 净值 2.49%，参考 0.16%。108 个月末数值，107 个月度收益。 | [English](https://github.com/runchengxie/quant-market-research/blob/1f5b1173f9323eb854b4fcf6ab9bbd8f4ac71f57/studies/asset_returns/followup-20261031.md), [中文](https://github.com/runchengxie/quant-market-research/blob/1f5b1173f9323eb854b4fcf6ab9bbd8f4ac71f57/studies/asset_returns/followup-20261031.zh-CN.md) | The cause of the 512100 gap.<br>512100 差距的原因。 |
| Ledger check / 账本核对 | **Synthetic fixture.** CNY 10,000 start, buy 100 at 10, sell at 12, 1.00 + 1.20 commission, 10,197.80 end.<br>**合成 fixture。** 初始 10,000 元，10 元买入 100 股，12 元卖出，佣金 1.00 + 1.20 元，期末 10,197.80 元。 | [English](https://github.com/runchengxie/quant-platform/blob/d5426dcb690e763e20e6ee328bfdc17b8c9fc45d/docs/migration/matched-ledger-comparison.md), [中文](https://github.com/runchengxie/quant-platform/blob/d5426dcb690e763e20e6ee328bfdc17b8c9fc45d/docs/migration/matched-ledger-comparison.zh-CN.md) | Agreement on real orders, or intraday timing.<br>真实订单或日内时点上的一致性。 |
| Dated report / 当日报告 | 2026-12-18: Hang Seng +0.61%, Nikkei 225 +1.20%, KOSPI -0.06%; 1,631 stocks up, 3,726 down; generated 18:45 Beijing time.<br>2026-12-18：恒生 +0.61%，日经 225 +1.20%，KOSPI -0.06%；上涨 1,631 只，下跌 3,726 只；北京时间 18:45 生成。 | [Release archive / 发布存档](https://github.com/runchengxie/quant-intel-pages/releases/tag/content-base-30d94e22215cb5f14df2ae4d6f054905910fb2b4561f6fc539c3d5c473f53113): `payload/reports/2026-12-18-evening.md` in `content.zip` | Why markets moved. The index and breadth figures were matched to the report, not recomputed.<br>涨跌原因。指数和涨跌家数只与报告核对，没有重新计算。 |
| Momentum rule / 动量规则 | 20-day rule, positive benchmark excess in 2 of 11 US windows (20 bps one way) and 2 of 10 Hong Kong windows (30 bps). Stock data ends 2026-10-20. Counted from the results file.<br>20 日规则在美股 11 个窗口中有 2 个跑赢（单边 20 bps），港股 10 个中有 2 个（30 bps）。股票数据截至 2026-10-20。由结果文件逐项计数。 | [Results JSON / 结果 JSON](https://github.com/runchengxie/global-market-research/blob/014a4d3870d3e00db8b66775012ae7bbb3a41e15/site/src/data/real-data-study.v1.json), [Method / 方法](https://github.com/runchengxie/global-market-research/blob/9575092afc2bd6f0dc9a100ad4d69e1f5d801cc2/docs/research/real-data-study.md) | Executable performance: the pools are current stocks. The linked offline demo is a **synthetic fixture**.<br>可执行的业绩：股票池按当前名单选定。所链接的离线演示是**合成 fixture**。 |

The website keeps at most five report dates, so the dated report page can disappear. The release archive is the lasting source.
日报网站最多保留五个报告日期，当日页面可能下线，应以发布存档为准。

## Roles / 分工

The author confirmed on 2026-12-24 that the ETF comparison, ledger check, dated report and momentum study reproduce only the parts of the work he handled. His employer authorized this disclosure with sensitive details removed. This statement covers the examples shown here and leaves the wider teams’ roles unspecified.

作者于 2026 年 12 月 24 日确认，ETF 对照、账本核对、当日晚报和动量规则四例只复现本人负责的部分，已获雇主授权并完成脱敏。该说明仅适用于这里展示的内容，不涉及原项目的团队分工。

## Independent filing study / 独立年报研究

The independent example precedes the four work cases. The 2024 Inovance report (p. 34, item 64) and the 2025 report (p. 35, item 57) match on objectives despite a title change. The second report records validation. Neither establishes customer acceptance or volume shipments. [Fixed comparison](https://github.com/runchengxie/quant-fundamental-research/blob/045a9a66a2e16f4d051f1805d7b03c555bc48bd0/docs/pilot.md) · [Open the matched project](https://runchengxie.com/quant-fundamental-research/projects.html?project=actuator).

独立研究列在四个工作案例之前。汇川技术 2024 年报第 34 页第 64 项和 2025 年报第 35 页第 57 项的名称有变化，研发目标一致。后一期披露了验证进展。两份报告均不足以证明客户验收或批量交付。[固定版本](https://github.com/runchengxie/quant-fundamental-research/blob/045a9a66a2e16f4d051f1805d7b03c555bc48bd0/docs/pilot.zh-CN.md) · [项目对照](https://runchengxie.com/quant-fundamental-research/projects.html?project=actuator#zh)。

The actuator illustration comes from [Quantamental Research, revision 045a9a6](https://github.com/runchengxie/quant-fundamental-research/blob/045a9a66a2e16f4d051f1805d7b03c555bc48bd0/docs/actuator.svg). It illustrates the product category. The filings supply the evidence of project status.

线性执行器示意图沿用量化基本面研究的线稿。项目进度以年报披露为准。
