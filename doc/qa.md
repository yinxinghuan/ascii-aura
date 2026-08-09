# ASCII Aura 视觉 QA

日期：2026-07-24

## 检查矩阵

| 项目 | 390×844 | 320×568 | 结果 |
|---|---:|---:|---|
| 产品首屏 | 已检查 | 已检查 | 平台头像默认转为字符人脸；黑底留白成立 |
| 原作 baseline | 已检查 | 已检查 | 侧栏全部原控件与默认生成器保留 |
| 同源头像注入 | 已检查 | 已检查 | CDN 二进制 MIME 归一化后，fetch→File→原 upload change→Canvas 重算成功 |
| 点按/横扫算法 | 已检查 | 已检查 | 原 select 变化，字符场即时重算 |
| 四算法完成 | 已检查 | 已检查 | 白底黑字反相 1.6 秒，4 段全亮 |
| 幽灵手 | 已检查 | 已检查 | 横扫可见且真实 dispatch 原算法 change |
| 横向溢出 | 无 | 无 | 产品通过；baseline 保留原桌面横向结构 |
| 控制台错误 | 无 | 无 | 清除 CodePen 循环保护残留后通过 |

## 修复/取舍记录

- 默认马图只在远程 URL 提供。已用浏览器读取原 710×510 图像，按自然尺寸裁取并本地化；视觉内容无重绘。
- 产品不直接把头像 `<img>` 覆盖到字符场；使用 CORS fetch→正确 MIME 的 File→原 Canvas 管线。头像接口、CORS 或解码失败时安全回退马图，不让首屏失败。
- 原输出 150 字符在手机上必须横向滚动。产品操作原 `asciiWidth` 降为 58–78，而不是缩放截图。

## 生命周期证据

- 未达到 0.08 可见比例时不加载 43KB 原 iframe 与默认图。
- 生成仅在图片加载/控件 change/input 发生，无 animation loop。
- pagehide 清 timer、断 observer、iframe 置为 `about:blank`。

## 标题锁定回归（2026-07-25）

- 增加 `[04·04] :: PORTRAIT SIGNAL` 与 `ASCII AURA` 终端式标题。
- 首轮 320×568 中字符头像顶缘进入标题，记为 P1；将窄屏 `<pre>` 下移 58px 后用同状态重拍关闭。
- 证据：`_qa/ui/title-lockup-v1/before-390x844.png`、`after-390x844.png`、`after-320x568.png`、`recheck-320x568.png`。

## 默认头像管线回归（2026-07-25）

### P0 — 原作重新生成依赖 CodePen 环境

- 旧版静态 `<pre>` 让奔马看似正常，但默认图 `onload`、头像上传和算法切换都会进入 `window.CP.shouldStopExecution()`；离开 CodePen 后 `window.CP` 不存在，真实重算全部抛错。
- 已机械清除 `shouldStopExecution / exitedLoop` 注入，只保留作者算法循环；上传、四算法和默认图均能在独立页面重算。

### P1 — 平台 WebP 被标成通用二进制

- 实际头像 CDN 返回 `Content-Type: application/octet-stream`。旧版直接沿用 `blob.type` 创建 File，FileReader 生成的 data URL 不是图片 MIME，浏览器无法稳定解码。
- 现在优先采用真实 `image/*` 响应头，否则根据 `.webp / .png / .gif / .jpg` 后缀归一 MIME；父层等待 `ascii-source-rendered(source=upload)` 后才撤加载层。

### 复验证据

- 为避免把真实用户头像固化进公开仓库，截图使用游戏自带的非个人化测试肖像；运行时另用平台 CDN 的 `.webp` 响应完成 `application/octet-stream → image/webp` 实测。
- 390×844 头像首屏：`_qa/ui/avatar-default-v2/avatar-390x844.jpg`。
- 320×568 头像首屏：`_qa/ui/avatar-default-v2/avatar-320x568.jpg`。
- 320×568 四算法完成：`_qa/ui/avatar-default-v2/four-algorithms-320x568.jpg`。
- 无头像回退：`_qa/ui/avatar-default-v2/fallback-horse-320x568.jpg`。
- 原版基线与 Atkinson 控件重算：`_qa/ui/avatar-default-v2/baseline-recheck-390x844.jpg`。
- 最终结果：P0/P1 均关闭；头像人脸轮廓、标题安全区、反相完成态与奔马回退均通过。

## 头像高对比度预处理回归（2026-08-09）

- 产品模式在头像上传转换前把原生成器 `contrast` 设为 `72`；浏览器实测 iframe 输入值为 `72`、输出 2449 个字符，且无控制台错误。
- `?baseline=1` 的 `contrast` 仍为 `0`，原作基线未被产品预设污染。
- 390×844 platform-layout 证据：`_qa/ui/high-contrast-v1/product-390x844.png`。测试头像使用仓库内非个人化 `horse.jpg`，不固化用户头像。
