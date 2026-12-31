# 研究作品集待办

[English](todo.md) · [首页](../README.zh-CN.md) · [现有研究面板](research-showcase.md)

2026-12-26 更新。[量化基本面研究](https://runchengxie.com/quant-fundamental-research/projects.html?project=actuator#zh)列在[精选研究](https://runchengxie.com/zh/projects/#featured-research)首位，后附四个工作案例。分工和来源见[核查记录](featured-research-evidence.md)。二维图仍为[离线原型](../experiments/supplier-map/README.zh-CN.md)，已记录移动端模拟结果。

## 首版 · 从 PDF 直接查到研究依据

- [x] 在现有项目页设置稳定的中英文精选作品入口。检查手机和桌面端的直接访问与语言切换。
- [x] 首屏用一个研究问题引出结论及其适用范围，注明个人分工，链接到报告或可复现实例。区分团队成果和个人贡献。读者无需等待动画或浏览代码仓库就能读懂结论。
- [x] 精选四例。Quant Market Research 展示基准选择及局限，Quant Platform 演示从订单到现金的核对，Quant Intel Pages 提供带日期和来源的日报，Global Market Research 展示离线跨市场实验。逐项检查公开权限、样本期、更新状态和局限，排除私人输入。
- [x] 链接两期研发披露和原文，保留研究仓库的计算逻辑。

## 可选的可视化试验

个人主页沿用现有的 WebGL 波浪背景。以后如果把关系图嵌入首页，不要再启动第二套动画循环。独立的[产业图谱](https://runchengxie.com/quant-fundamental-research/industry.html#zh)运行在研究项目的网站上。

- [x] 先做二维供应商关系图和支持键盘操作的关系列表。选中关系时显示来源和有效期。
- [x] 检查明暗主题、减少动态效果、禁用 WebGL、触屏和打印效果。对比当前页面的移动端加载速度。改站时运行 `pnpm test` 和 `pnpm run test:browser`。如果试验拖慢阅读或遮挡证据，保留简单版本。

- [ ] 嵌入前核对公开结果的版本、期间和未知项，缺少数据时仍可打开原文。仅在能加快关系查询时评估按需加载的三维图。
