import {studioObjects} from './studio-catalog.js';
import {memoriesHku} from './memories-hku.js';
import {memoriesInternet} from './memories-internet.js';
import {memoriesAi} from './memories-ai.js';
import {memoriesCreator} from './memories-creator.js';
export const stages = [
  {
    id: 'hku',
    period: '2020–2024',
    place: '港岛 · 西环',
    title: '港岛求学',
    english: 'HONG KONG',
    intro: '我在香港大学读电子工程，2024 年从港大毕业。',
    summary: '我的本科专业是电子工程。后来做产品、拍 AI 科技视频，我都保留了一个习惯，先把东西拿到手，自己试一遍。',
    objects: [
      {
        id: 'clock', name: '港大钟楼', category: '香港大学 · 本科',
        copy: '我想用港大的红砖钟楼做这份简历的起点。2024 年本科毕业之后，我带着电子工程的背景，去做了产品经理。',
        p: [-0.72, 6.806, -0.938], fxLabel: '表盘亮起，钟摆开始摆动'
      },
      {
        id: 'scope', name: '示波器', category: '电子工程 · 实验台',
        copy: '肉眼看不见的电信号，接上示波器就能看到波形。现在我讲一个 AI 功能，也喜欢先找一个能拍下来、让人亲眼看见的结果。',
        p: [4.01, 2.125, 3.08], fxLabel: '示波器显示信号波形'
      },
      {
        id: 'tram', name: '叮叮车', category: '港岛街头 · 双层电车',
        copy: '我想在港大这一站留一点校园以外的风景。双层电车、头顶交错的电线、路尽头的一小片海，都是我给这段香港求学经历选的坐标。',
        p: [-3.15, 1.22, 5.07], fxLabel: '叮叮车亮灯，沿轨道驶出'
      },
      {
        id: 'sign', name: '冰室霓虹', category: '西环 · 街边冰室',
        copy: '讲到在香港读书，我想把街边冰室的繁体招牌也收进来。红砖楼旁边留一间小店，这一页简历里就有了整座城市的一角。',
        p: [6.76, 2.45, 3.7], fxLabel: '「冰」「室」两字依次亮起'
      }
    ]
  },
  {
    id: 'internet',
    period: '2022–2025',
    place: '互联网行业',
    title: '互联网产品',
    english: 'INTERNET DISTRICT',
    intro: '读书时，我在字节跳动和快手做过产品经理实习，毕业后通过校招加入阿里。',
    summary: '我先后有过两段互联网产品实习。港大毕业后，我以校招生的身份进入阿里，继续做产品。',
    objects: [
      {
        id: 'bytedance', name: '抖音音符', category: '产品经理 · 实习',
        copy: '还在港大读电子工程时，我就去字节跳动实习做产品。实验室里，我盯着示波器上的波形。换到工位上，我开始想，用户会把手指停在哪个按钮上？',
        p: [-3.95, 3.32, 1.22], fxLabel: '音符向前突进，红青拳影扫过屋顶'
      },
      {
        id: 'kuaishou', name: '快手小快', category: '产品经理 · 实习',
        copy: '在快手做产品实习时，我从产品经理的角度看拍摄页面。后来自己做视频，架好相机才发现，一个人出镜时，连按下录制键都得先想好。',
        p: [0.12, 3.08, 1.02], fxLabel: '小快架起双臂，镜头亮起一圈橙光'
      },
      {
        id: 'alibaba', name: '天猫黑猫', category: '产品经理 · 校招入职',
        copy: '港大毕业后，我通过校招加入阿里，正式成了产品经理。旁边工牌架上的三张工牌里，这张是我的第一份全职工作。',
        p: [3.91, 3.45, 1.31], fxLabel: '黑猫跃起挥爪，橙色围巾向后扬起'
      }
    ]
  },
  {
    id: 'enterprise',
    period: '2025–2026',
    place: '上海 · 企业 AI',
    title: '上海的 AI 现场',
    english: 'SHANGHAI',
    intro: '离开阿里后，我在上海一家 To B AI 公司做产品经理。',
    summary: '从互联网产品转到企业 AI，我开始更关心它怎么被人用起来。放进一天的工作里，它能帮谁省下哪一步？',
    objects: [
      {
        id: 'shanghai', name: '上海江岸', category: '上海 · 职业转折',
        copy: '离开阿里后，我在上海继续做产品，方向换成了企业 AI。把这段经历放在江边，是想让你一看到东方明珠，就知道故事已经到了上海。',
        p: [-4.85, 4.9, -3.18], fxLabel: '浦江两岸亮灯，渡轮开动'
      },
      {
        id: 'inference', name: '图像推理终端', category: '企业 AI · 可视化演示',
        copy: '做企业 AI 产品时，我关心的是用完模型，人能拿到什么。我用江面的图片举个例子，输入一幅图，屏幕上就能标出画面里的客轮。',
        p: [-0.54, 1.88, 0.22], fxLabel: '画面框出 1 艘客轮'
      },
      {
        id: 'rack', name: '计算机柜', category: '企业 AI · 算力',
        copy: '在产品界面上，用户看到的可能只有一个结果。我把机柜也放进场景，让你顺着风扇和指示灯，看看一次请求背后还有哪一端在工作。',
        p: [3.52, 1.66, 0.99], fxLabel: '散热风扇转动，指示灯逐排亮起'
      }
    ]
  },
  {
    id: 'creator',
    period: '2026 至今',
    place: '现在 · Avery胡同学',
    title: '一个人的片场',
    english: 'INDEPENDENT STUDIO',
    intro: '我在小红书、抖音、视频号和 B 站分享 AI 实践，也独立开发了视频风格库、动效厨房和创作驾驶舱等产品。',
    summary: '从选题、试产品到拍摄和剪辑，我自己把一条视频做完。我也拍个人故事，聊聊从港大毕业、大厂离职，到独立创作的选择。',
    objects: [
      {
        id: 'camera', name: '轨道摄影机', category: '独立创作 · 拍摄',
        copy: '我平时会用 iPhone 和影石相机拍视频。一个人出镜，机位放在哪里、能不能看到提词，都得自己试到合适。',
        p: [-2.84, 3.62, 1.97], fxLabel: '摄影机沿轨道移动并转向'
      },
      {
        id: 'slate', name: '场记板', category: '独立创作 · 开拍',
        copy: '从决定讲什么，到写稿、试拍和剪辑，一条视频要经过我好几次取舍。合上这块场记板，就到了我从准备切换到正式开拍的那一刻。',
        p: [1.46, 3.1, 1.34], fxLabel: '场记板合拢，开拍灯亮起'
      },
      {
        id: 'projector', name: '胶片放映机', category: '独立创作 · 放映',
        copy: '我喜欢先把最想给你看的那几秒放出来，再讲我是怎么做的。技术原理可以慢慢说，画面得先让屏幕另一边的人愿意留下来。',
        p: [5.2235, 5.1538, -1.2965], fxLabel: '片盘转动，银幕上出现江面渡船'
      }
    ]
  }
];

const memories=[memoriesHku,memoriesInternet,memoriesAi,memoriesCreator];
stages.forEach((stage,i)=>stage.objects.push(...memories[i]));
stages[3].objects.push(...studioObjects);
export const asset=name=>{
 const key=/^island-[0-3]$/.test(name)?'space-'+name:name;
 return globalThis.ATLAS_FILES?.[key]||'./'+key+(/space-mask/.test(key)?'.png':'.webp');
};
export {islandPositions as starPositions} from './island-camera.js';
