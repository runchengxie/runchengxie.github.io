# 供应商关系图原型

[English](README.md)

这是一个可选的二维关系图，配有可用键盘操作的关系列表。**全部内容均为合成样例**：公司、关系、来源和有效期标记都是虚构的。T0–T4 只表示先后顺序，不是日期。原型未发布，网站没有链接指向它，Astro 构建产物也不包含它。

## 本地预览

按[开发说明](../../docs/development.zh-CN.md)准备 Node.js 并安装依赖，然后在仓库根目录运行：

```sh
node experiments/supplier-map/preview.mjs
```

打开 `http://127.0.0.1:4330/?lang=zh` 或 `?lang=en`。可用 `PORT` 更换端口。

按 Tab 进入列表，再用方向键切换，也可以在图中选择连线。选中的关系会显示来源和有效期。网址中的 `relation` 参数用于在切换语言时保留选择。打印时会列出每条关系的依据。

## 检查与测量

```sh
pnpm exec playwright install chromium
node experiments/supplier-map/browser-test.mjs
node experiments/supplier-map/measure.mjs
```

`SCREENSHOT_DIR` 可将截图和 PDF 保存到已有目录。`SITE_ORIGIN` 可把已构建网站的首页和项目页加入测量。这两个脚本不属于 `pnpm test` 或 CI。

## 局限

- 公司位置在 `sample.js` 中手工设定，没有自动布局、筛选或缩放，只适合少量关系。
- 每条关系约增加 19 个 DOM 元素，且全部一次渲染。使用更大的数据集前应重新测量。
- 关系图依赖 JavaScript。禁用时只显示提示。
- 配色跟随系统主题，不读取网站保存的主题选择。
