# 3D个人简历：宇宙岛屿漫游

[下载完整项目](https://github.com/AverrryHu/3d-resume-islands/archive/refs/heads/main.zip) · [直接下载单文件网页](https://github.com/AverrryHu/3d-resume-islands/raw/refs/heads/main/dist/index.html) · [用自己的简历复刻](guide/REMAKE.md)

我把简历里的四段经历，做成了宇宙里的四座岛。

在港大，你可以点一下叮叮车，看它沿着山脚开出去。滚一下鼠标，我会换上宇航服，沿着光轨飞到下一段经历。最后一站是我现在的片场，点亮银幕，能翻到我做过的九个项目。

![穿上宇航服，沿着多层光带从港大飞过互联网园区和上海江岸，抵达独立片场](guide/images/webgl/voyage.gif)

## 把简历发给 AI，做一份你自己的

给能读附件、访问项目文件并运行代码的 AI 编程助手上传一份**脱敏后的 PDF、Word 简历或简历截图**，再复制下面这段话。也可以直接粘贴几段经历。如果助手打不开 GitHub，就把上方的项目 ZIP 一起发给它。

```text
请根据我上传的简历，参考这个项目，直接做一份属于我的可交互 3D 个人网站。
https://github.com/AverrryHu/3d-resume-islands

先读仓库的 AGENTS.md 和 guide/REMAKE.md。沿用深色宇宙、微缩浮岛、光轨、换装小人和点击实物讲故事的方式。请你从简历里找出关键转折，为我重新设计每座岛的地貌、地标、人物装束和互动，让人只看画面也能分辨这段经历。

年份、任职、成果和作品链接以我提供的资料为准。缺资料就省略，不编造，也不要沿用原作者的信息。请先给出简短的场景构思，随后直接完成开发和测试，交付可预览的网站、能离线打开的 HTML 和可编辑源码。请保留在本地，等我明确同意后再公开。
```

简历交给你选择的 AI 助手即可。这个演示网站没有简历上传入口，也不需要把原件提交到 GitHub。

**举个例子**。假设你参与过一座废弃厂房的屋顶花园改造，负责画灌溉分区图。你的岛可以是一片生锈的锯齿屋顶，长着一排排绿色种植箱。访客拧开阀门，三条水路依次亮起，就能看懂你做的是哪一部分。

[看一份虚构简历怎样变成四座岛](examples/landscape-designer.md) · [看完整的设计与代码改造指南](guide/REMAKE.md)

## 先玩一圈

下载 ZIP 后解压，双击 `dist/index.html`。也可以只下载上面的单文件网页，用浏览器打开。漫游和作品浏览都能离线运行，访问外部产品与社交平台需要联网。

| 港岛求学 | 互联网产品 |
| --- | --- |
| ![红砖钟楼与双层电车](guide/images/webgl/campus.jpg) | ![霓虹园区和楼顶对决](guide/images/webgl/city.jpg) |
| 点示波器看波形，再试试毕业相机的两张照片。 | 试着点楼顶的三个角色，再翻一下工牌架。 |
| **上海企业 AI** | **独立创作** |
| ![滨江实验室与推理终端](guide/images/webgl/river.jpg) | ![片场银幕与四台监视器](guide/images/webgl/studio.jpg) |
| 点推理终端识别江面客轮，再到验收台比较两份答案。 | 依次点场记板、摄影机、放映机。点银幕选作品，点左侧监视器查看四个频道。 |

鼠标拖动环看，滚轮或左右方向键换岛。点地面或按 `W A S D` 行走。手机上轻触实物，点底部时间线换岛。想一次看完，就点「漫游」。

动图和截图来自完整的 3D 场景。加载时你可能会先看到一条细蓝线，等 WebGL 2 场景就绪后，就能看到多层光带并自由环看。设备不支持 WebGL 2 时，网页会继续显示轻量版。

## 本地开发

使用 Node.js 20 或更高版本。在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
```

构建结果是 `dist/index.html`，包含 Three.js、场景和贴图。改动请写在 `src/` 下。预览开发版可以在根目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，然后打开 [本地开发页](http://127.0.0.1:8080/src/)。

- [经历和物件文案](src/stories.js) · [四座岛的装配入口](src/geometry.js) · [人物行走](src/walkways.js) · [飞行轨迹](src/flight.js)
- [作品与社媒清单](src/studio-catalog.js) · [海报绘制](src/studio-art.js) · [如何换成自己的内容](guide/REMAKE.md#改代码时从哪里下手)
- `npm test` 检查步行路径、物件索引、飞行端点和内嵌资源。改编完成后再运行 `npm run check:mine`，帮助找出遗漏的示例信息。原版运行这项检查会主动报出我的资料。

欢迎用这套结构讲自己的故事。复刻时请换成你自己的身份、经历、作品和有权使用的素材。项目内附 [Three.js 许可声明](src/three-LICENSE.txt)。页面中的机构和平台标识用于说明个人经历及作品去向。

**Avery胡同学** · [GitHub](https://github.com/AverrryHu) · [个人主页](https://averyhu.world)
