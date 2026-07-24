# ASCII Aura 视觉 QA

日期：2026-07-24

## 检查矩阵

| 项目 | 390×844 | 320×568 | 结果 |
|---|---:|---:|---|
| 产品首屏 | 已检查 | 已检查 | 奔马字符轮廓清楚，黑底留白成立 |
| 原作 baseline | 已检查 | 已检查 | 侧栏全部原控件与默认生成器保留 |
| 同源头像注入 | 已检查 | 已检查 | fetch→File→原 upload change 成功 |
| 点按/横扫算法 | 已检查 | 已检查 | 原 select 变化，字符场即时重算 |
| 四算法完成 | 已检查 | 已检查 | 白底黑字反相 1.6 秒，4 段全亮 |
| 幽灵手 | 已检查 | 已检查 | 横扫可见且真实 dispatch 原算法 change |
| 横向溢出 | 无 | 无 | 产品通过；baseline 保留原桌面横向结构 |
| 控制台错误 | 无 | 无 | 通过 |

## 修复/取舍记录

- 默认马图只在远程 URL 提供。已用浏览器读取原 710×510 图像，按自然尺寸裁取并本地化；视觉内容无重绘。
- 产品不直接跨域 `img`→Canvas；沿用 Dither Field 已验证的 CORS fetch→blob。平台头像无 CORS 时安全回退马图，不让首屏失败。
- 原输出 150 字符在手机上必须横向滚动。产品操作原 `asciiWidth` 降为 58–78，而不是缩放截图。

## 生命周期证据

- 未达到 0.08 可见比例时不加载 43KB 原 iframe 与默认图。
- 生成仅在图片加载/控件 change/input 发生，无 animation loop。
- pagehide 清 timer、断 observer、iframe 置为 `about:blank`。

## 标题锁定回归（2026-07-25）

- 增加 `[04·04] :: PORTRAIT SIGNAL` 与 `ASCII AURA` 终端式标题。
- 首轮 320×568 中字符头像顶缘进入标题，记为 P1；将窄屏 `<pre>` 下移 58px 后用同状态重拍关闭。
- 证据：`_qa/ui/title-lockup-v1/before-390x844.png`、`after-390x844.png`、`after-320x568.png`、`recheck-320x568.png`。
