# 主页波纹

[English](copper-cover.md)

个人主页沿用 Enrichr 的粒子波面，基础版本来自小微盘研究的 `57fed8a60a689686dfeafff282de51aa2474c129`。这次借用[小微盘 A5 版](https://github.com/runchengxie/a-study-in-small-caps/tree/c5b36e5e68ba776e2f768694c240db819d513b4a)的远近层次、扩散波纹和滚动过渡，保留个人简介和精选项目入口。开场保持原速六秒，随后减速至停止。移动鼠标或轻触波面可以唤醒动画，手机仍可正常滚动。

Astro 构建时在内存中应用 `configs/home-wave.patch`。升级渲染器时需一起核对补丁和源文件摘要。原始代码和许可记录保留在 `public/third-party-notices/enrichr/`，页脚标明来源。原许可允许预览期间用于个人和客户项目，两站运行时互相独立。

`src/lib/home-wave.ts` 负责语言、主题和暂停偏好。启用减少动态效果时显示静帧，切到后台或滚出视野后停止绘制。小屏、粗指针或不超过四个逻辑核心的设备使用约 14,700 个粒子，像素比上限为 1.25。装饰性 K 线不代表市场数据。没有 WebGL 或关闭脚本时，正文和阅读入口仍然可用。

运行 `bash script/check` 和 `pnpm run test:browser` 检查构建、鼠标与触屏操作、滚动、暂停和静态展示。若 Chromium 报资源不足，先检查临时目录的剩余空间，必要时把 TMPDIR 指到本次任务独立的短路径。
