# ASCII Aura 技术文档

## 1. 技术栈

- TypeScript + Vite 5。
- 主体为原作原生 JavaScript、Canvas 2D 像素读取与 `<pre>` 等宽字符渲染。
- 产品层使用同源 iframe DOM、Aigram postMessage/WKWebView bridge、CORS fetch、MIME 归一化、DataTransfer、Pointer Events、IntersectionObserver 与 Web Audio API。

## 2. 目录结构

- `public/upstream/original.html`：从原 CodePen 运行帧抽取的 HTML/CSS/27KB JavaScript；默认图改为本地相对路径，移除离开 CodePen 后会崩溃的 `window.CP` 循环保护注入，并在默认图/上传图完成真实重算后发出同源完成事件。
- `public/upstream/horse.jpg`：原作 710×510 默认马图，从浏览器原尺寸画面无缩放抽取。
- `src/main.ts`：延迟加载、产品 CSS、头像注入、原算法控制、幽灵手、完成和音频。
- `src/shared/runtime/bridge.ts`：平台规定的 Aigram API 双路径桥接。
- `public/THIRD_PARTY_NOTICES.txt`：原作者、原链接、MIT 与保留机制。
- `doc/`：需求、视觉、界面、技术和 QA。

## 3. 核心模块

- 基线：`?baseline=1` 只加载本地原作快照，侧栏、上传、亮度/对比度/模糊、4 种抖动、6 种字符集、边缘检测、复制/下载全部保留。
- 原算法：Floyd–Steinberg、Atkinson、Noise、Ordered 均由原脚本生成；产品只修改原 `#ditherAlgorithm` value 并 dispatch change。
- 头像：优先读 `?avatar_url`，否则通过 Aigram 用户接口读 `head_url`；接口最多等待 4 秒。产品层先把原生成器 `contrast` 设为 `72`（约 `1.78×` 对比度系数），再将 CORS fetch 的响应按 URL 后缀从 `application/octet-stream` 归一为 `image/webp`、`image/png` 或 `image/jpeg`，创建 File，经 DataTransfer 写入原 `#upload` 并 dispatch change。对比度因此在原 Canvas 灰度采样后、抖动和字符映射前生效，而不是作为成品 CSS 滤镜。父层等待 iframe 的 `ascii-source-rendered(source=upload)` 后才撤掉加载层，因此用户首先看到的是高对比度头像字符场。
- 移动构图：产品隐藏原 sidebar，按屏宽把原 `asciiWidth` 改为 58–78，输出仍是原 `<pre>`，没有截图或替代滤镜。
- 标题构图：父层等宽标题锁定位于 guest shell 下方；320px 宽时 iframe 内原 `<pre>` 下移 58px，标题与字符头像保持独立轮廓，390px 档仍居中。
- 交互：点按或横扫每 42px 调一次 `cycleAlgorithm()`；真实用户操作记录唯一算法，幽灵演示只改输出不计完成。
- 生命周期：0.08 可见前 iframe 无 src；主体转换仅在输入事件执行，无常驻 RAF；pagehide 卸载 iframe。
- 回退：头像接口、CORS、fetch、MIME 或 File 解码失败只输出 warning，4 秒后原奔马仍是完整可玩的视觉；任何重算都不依赖 CodePen 运行时。

## 4. 扩展点

- 调字符密度：修改 `Math.floor(innerWidth / 5)` 与 58–78 边界。
- 调触控节奏：修改横扫阈值 42px、算法顺序数组和 4 种完成条件。
- 换默认图：替换 `public/upstream/horse.jpg`，保持 710×510 或同步更新基线证据。
- 加新算法：必须在原脚本中增加真实像素算法及 select option，再扩展产品 `algorithms`；不要只加 CSS 滤镜。
- 接平台数据：在 `complete()` 后追加事件/存档，不能等待网络再重算字符。
