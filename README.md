# 输入区整理（SillyTavern 扩展）

把酒馆输入框上方的 **QR 快捷回复**压成单行、支持左右滑动，并可一键折叠，给正文腾出空间。

## 安装

1. 把整个 `st-inputbar` 文件夹放进：
   `public/scripts/extensions/third-party/`
2. 刷新酒馆页面 → 设置 → 扩展 → 允许第三方扩展 → 打开「输入区整理」
3. 完成。QR 行右侧会出现「收起 / 展开」。

## 它做什么

- QR 行固定单行，禁止换行，横向可滑动；
- 折叠后只保留 20px 的窄条；
- 所有插件塞进 QR 行的按钮（如酒馆助手的工具栏）一起被压成一行；
- 不改酒馆本体文件，不删除任何功能，禁用扩展即完全还原。

## 它不做什么

- 不会合并“插件自己另起一条工具栏”的情况（那需要针对具体插件加选择器）；
- 不处理 QR 的「浮出窗口（popout）」模式。

## 自检

浏览器控制台：

```js
const b = document.querySelector('#qr--bar');
console.log(getComputedStyle(b).flexWrap,      // 期望 nowrap
            getComputedStyle(b).justifyContent, // 期望 flex-start / flow-start
            b.scrollWidth, b.clientWidth);      // scrollWidth 应大于 clientWidth
```

## 兼容性

- 适配 SillyTavern 1.12+（QR 为内置扩展）；
- 已测试：1.19.0 + Claude Web 主题、手机 384px 宽度；
- 其他主题理论上兼容（`hardenBar()` 用内联 !important 兜底）。

## License

MIT
