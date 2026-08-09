# ASCII Aura 视觉文档

## 1. Visual thesis

- 情绪承诺：自己的脸被拆成一片会改变语言规则的字符云。
- 标志时刻：第四种算法出现后，全场黑白反相呼吸。
- 必须：真实原生成器、等宽字符密度、头像轮廓、四种抖动差异。
- 禁止：用滤镜截图冒充 ASCII、保留桌面控制面板、俗气霓虹标题或设备框。

## 2. Composition

- 390×844 / 320×568，字符场居中占 88–96% 宽度；320px 窄屏将字符场下移 58px，为标题保留完整负空间。
- baseline 原桌面布局不动；产品按屏宽改原输出字符数，不用整页截图缩放。
- 产品标题位于平台壳下方左上角，不遮挡头像字符轮廓。

## 3. Color

- 黑 `#000`、字符白 `#eee`；完成短暂反相为白底黑字。
- 不加彩虹，因为算法形态才是主体。

## 4. Typography

主体使用原 Consolas/Monaco/Liberation Mono；产品 4.5–5px 字号与等值行高。标题使用同一等宽家族，眉题 8px、主标题 34–43px，并以 `::`、方括号和一格字符错位形成终端身份。加载文案 9px Arial/PingFang SC。

## 5. UI and icons

一个 Google Material `touch_app` 轮廓、底部 4 段刻痕。单指无需说明文字。

## 6. Motion and VFX

每次输入以原 Canvas 像素计算重排整个 `<pre>`；产品只加 180ms opacity 呼吸和完成反相，不加伪粒子。

## 7. Assets

- baseline 默认图：原作 `horse.png`，通过浏览器原尺寸 710×510 抽取并本地化为 `horse.jpg`。
- product：默认使用当前用户头像；加载层必须覆盖“取头像 → 解码 → 原算法首次重算”的过程，失败才回退奔马。
- 产品头像在字符化前使用原生成器 `contrast=72` 做高对比度预处理，强化五官与外轮廓；baseline 不应用该预设。

## 8. Anti-patterns

- 禁止自己重写近似抖动器。
- 禁止把头像作为普通 `<img>` 覆盖字符场；必须经原 Canvas 像素与 ASCII 算法重算。平台 CDN 返回通用二进制 MIME 时先按 URL 后缀修正，再进入 FileReader。
- 禁止幽灵手只移动而不 dispatch 原 select change。

## 9. Vertical-slice acceptance

- baseline 所有面板和默认马 ASCII 与原 CodePen一致。
- 产品头像/回退、四算法触控和完整高潮在 390/320 可用。
- 构建内资源全部使用相对路径；唯一动态外部图像是平台返回的当前用户头像 URL，失败不影响回退。
