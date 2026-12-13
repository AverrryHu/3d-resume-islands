import {studioObjects} from './studio-catalog.js';
import {memoriesHku} from './memories-hku.js';
import {memoriesInternet} from './memories-internet.js';
import {memoriesAi} from './memories-ai.js';
import {memoriesCreator} from './memories-creator.js';
export const stages = [
  {
    id: 'hku',
    period: '2022–2024',
    place: '港岛 · 西环',
    title: '港岛求学',
    english: 'HONG KONG',
    intro: '我在香港大学工程学院读 Innovative Design and Technology 硕士，毕业项目是设计和开发一款区块链游戏。',
    summary: '本科在北京航空航天大学读通信工程，之后在香港大学工程学院攻读 Innovative Design and Technology 硕士。',
    objects: [
      {
        id: 'clock', name: '港大钟楼', category: '香港大学工程学院 · 硕士',
        copy: '2022 年 9 月到 2024 年 7 月，我在港大读 Innovative Design and Technology。我的课表里既有机器学习、数据挖掘，也有产品与美学设计。',
        p: [-0.72, 6.806, -0.938], fxLabel: '表盘亮起，钟摆开始摆动'
      },
      {
        id: 'scope', name: '示波器', category: '从北航到港大 · 我的专业',
        copy: '这段波形对应我本科时学的《信号与系统》。我在北京航空航天大学读通信工程，后来到香港大学工程学院读 Innovative Design and Technology 硕士。',
        p: [4.01, 2.125, 3.08], fxLabel: '示波器显示信号波形'
      },
      {
        id: 'tram', name: '叮叮车', category: '港岛街头 · 双层电车',
        copy: '从红砖钟楼沿着山坡往下看，双层电车正停在山脚。点一下这辆绿色的叮叮车，看它沿着架空电线下的轨道驶出。',
        p: [-3.15, 1.22, 5.07], fxLabel: '叮叮车亮灯，沿轨道驶出'
      },
      {
        id: 'sign', name: '冰室霓虹', category: '西环 · 街边冰室',
        copy: '电车站旁边有一家小冰室。点亮红白遮阳篷上方的招牌，看看「冰」和「室」两个字会亮起什么颜色。',
        p: [6.76, 2.45, 3.7], fxLabel: '「冰」「室」两字依次亮起'
      }
    ]
  },
  {
    id: 'internet',
    period: '2023–2024',
    place: '互联网行业',
    title: '互联网产品',
    english: 'INTERNET DISTRICT',
    intro: '读研期间，我在快手做搜索广告，在字节跳动做抖音广告体验。2024 年，我通过校招加入阿里国际，担任 AI 数据产品经理。',
    summary: '在快手和字节跳动实习时，我做的是商业化产品。加入阿里国际后，我负责 AI 找数问数平台，也参与了全球消费者资产平台的优化。',
    objects: [
      {
        id: 'bytedance', name: '字节跳动 · 抖音', category: '2023–2024 · 商业化产品经理实习',
        copy: '在广告体验团队，我参与了抖音商业服务满意度（NPS）的建设，负责非闭环广告评价的采集和清洗。我给写评页加了图评和追评，也优化了低质评价的过滤。',
        p: [-3.95, 3.32, 1.22], fxLabel: '音符向前突进，红青拳影扫过屋顶'
      },
      {
        id: 'kuaishou', name: '快手 · 搜索广告', category: '2023 · 商业化产品经理实习',
        copy: '在快手，我负责搜索效果广告的样式迭代。怎么多展示几件商品，又尽量少占用自然搜索结果的位置？我做了主题中间页，也把多张广告卡片放进同一个列表。',
        p: [0.12, 3.08, 1.02], fxLabel: '小快架起双臂，镜头亮起一圈橙光'
      },
      {
        id: 'alibaba', name: '阿里国际 · AI 找数', category: '2024 · AI 数据产品经理 · 校招',
        copy: '「这个指标怎么算？该查哪张表？」我在阿里国际数据平台部负责从零搭建 AIDC Data。这个平台用检索增强生成（RAG），让同事直接用自然语言找底表、查指标口径。',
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
