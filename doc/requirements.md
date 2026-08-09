# ASCII Aura 需求文档

## 1. Overview

一个 10–18 秒的身份字符场：原 ASCII 生成器把用户头像化为高密度字符，单指触摸/横扫依次切换 4 种原抖动算法，集齐后全场反相呼吸一次。

## 2. Visual Design

基线完整保留 Mike Bespalov 原作的深色侧栏、所有生成参数、等宽字符输出和默认奔马图。产品模式隐藏参数面板，让原 `<pre>` 字符场占满竖屏；加入顶部终端式 `ASCII AURA` 标题锁定，仅保留 4 段 1px 刻痕和 Material `touch_app` 幽灵手，无设备框或按钮。

## 3. Game Mechanics

- `?baseline=1` 加载固定 HTML/CSS/JS 与本地化的 710×510 默认马图，所有控制和下载能力不变。
- 产品默认读取当前 Aigram 用户 `head_url`；以 CORS fetch 获得头像字节，按 URL 后缀修正平台 CDN 可能返回的 `application/octet-stream` MIME，再经 `DataTransfer` 写入原 `#upload` 文件输入并 dispatch change，完整复用原 FileReader/Canvas/ASCII 管线。
- 产品在头像上传事件前把原生成器 `contrast` 预设为 `72`；原算法先对灰度像素做约 `1.78×` 高对比度拉伸，再执行抖动与字符映射，以强化五官、发际和脸部轮廓。该预设不作用于 `?baseline=1`。
- 产品加载层等待头像经原算法完成首次字符重算后再退场；头像为空、4 秒接口超时、CORS、fetch 或解码失败时保留原奔马，不显示空画面。
- 本地和视觉 QA 可用 `?avatar_url=<公网图片>` 覆盖平台头像；baseline 永远使用原奔马。
- 产品按屏宽把原 `asciiWidth` 设为 58–78 字符；不改变原生成算法。
- 单次点按或每横扫 42px，依次切换 `floyd / atkinson / noise / ordered` 原 select 并 dispatch change。
- 用户真实操作集齐 4 种算法后，字符场反相、提亮 1.6 秒；5 秒后清空 4 段。
- 3.2 秒无人操作时幽灵手横扫字符场，并真实切换一次原算法；演示不计入完成。
- 0.08 可见比例前不加载 iframe；离屏/隐藏时暂停父层动画，ASCII 本身无 RAF。

## 4. Controls

- Touch/Pointer 点按字符场：切换下一个抖动算法。
- Touch/Pointer 横扫：每 42px 切换一次，字符即时重算。
- 无隐藏手势，因此无文字说明。

## 5. Win / Lose Conditions

无失败。真实操作覆盖 4 种算法后进入 1.6 秒黑白反相高潮，4 段刻痕全亮；5 秒后重置。

## 6. Sound Effects

- 算法切换：130–260Hz 三角波，65ms，峰值 0.006，四种算法按 1.0 / 1.12 / 1.25 / 1.5 倍频。
- 完成：90Hz→440Hz 锯齿波，300ms，峰值 0.011。
- 音频失败不影响原字符生成。
