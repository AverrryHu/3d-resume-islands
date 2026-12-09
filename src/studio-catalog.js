// Snapshot of the author's repositories and public portfolio. Only public destinations belong here.
export const author='Avery胡同学';
export const github='https://github.com/AverrryHu';
export const works=[
  {key:'atlas',name:'视频风格库',short:'风格库',title:'Motion Atlas',category:'影像参考',labels:['150 个案例','5 种场景'],color:'#ffb064',
   text:'想好一条片子怎么拍，往往得先找到一支对的参考。我按口播、产品、电影叙事等场景选片，给每个案例写下选片理由和能直接复制的导演提示词。',
   repo:'avery-motion-atlas',url:'https://averrryhu.github.io/avery-motion-atlas/',cta:'打开风格库'},
  {key:'kitchen',name:'动效厨房',short:'动效厨房',title:'Motion Kitchen',category:'视频后期',labels:['22 类模板','透明视频'],
   text:'剪口播时，一张图表、几个字，常常就要做半天。我把常用动效做成了模板。换掉图文，调好节奏，就能导出带透明背景的素材，叠回原片。',
   repo:'motion-kitchen',color:'#f68769'},
  {key:'cockpit',name:'创作驾驶舱',short:'驾驶舱',title:'Creator Cockpit',category:'内容管理',labels:['选题排期','复盘实验室'],
   text:'一个人负责选题、拍摄、剪辑和发布，我需要知道今天先做哪件事。从随手记下的一个点子，到发布后的一次复盘，可以在同一张看板上跟进。',
   repo:'creator-cockpit',color:'#94cde5'},
  {key:'topic',name:'选题研究助手',short:'选题助手',title:'Topic Research',category:'创作助手',labels:['AI Skill','腾讯文档'],
   text:'什么选题值得我拍？这个助手整理近两周多个平台的高表现内容，再对照我的经历、已有作品和拍摄条件，把候选题和推荐理由写进在线表格。',
   repo:'personal-topic-research-assistant',color:'#efc276'},
  {key:'focus',name:'Focus',short:'Focus',title:'Focus',category:'专注学习',labels:['ADHD 友好','本地优先'],
   text:'订阅的内容越多，越需要决定哪些值得认真看。我把学习拆成待处理、稍后学习和归档三个步骤，支持边看边读文字稿、记笔记和整理想法。',
   repo:'focus-adhd-learning',color:'#aff1ca'},
  {key:'subs',name:'Only Subs',short:'Only Subs',title:'Only Subs',category:'信息订阅',labels:['YouTube','播客 RSS'],
   text:'我想打开一个收件箱，只看自己订阅的频道和播客。这里按时间整理更新，保留未读进度，还能提取文字稿，方便我先扫一眼再决定要不要看。',
   repo:'only-subs',url:'https://onlysubs.netlify.app',cta:'打开订阅台',color:'#8faef8'},
  {key:'night',name:'逃酒模拟器',short:'逃酒模拟器',title:'After Hours',category:'互动游戏',labels:['上海夜场','多结局'],
   text:'上海的周末夜晚，怎么才能体面地提前回家？每轮选择都会改变清醒值、面子和钱包。试试不同的脱身方式，最后收下一份属于你的夜局战报。',
   url:'https://taojiu.netlify.app',cta:'开始试玩',color:'#ff9ead'},
  {key:'world',name:'AveryHu.world',short:'个人主页',title:'AveryHu.world',category:'个人网站',labels:['中英双语','交互简历'],
   text:'这是我把个人经历做成网页的一次尝试。从港大走到产品经理的工位，再走进自己的片场。我也把一路上收藏的 AI 文章、产品和学习资源放在了这里。',
   repo:'Avery-s-Onepage',url:'https://averyhu.world',cta:'访问个人主页',color:'#95dacf'},
  {key:'dapp',name:'链上白名单',short:'白名单',title:'Whitelist',category:'早期技术实验',labels:['Solidity','Next.js'],
   text:'学智能合约时，我选了一个最小的例子。连接钱包、读出名单人数、申请加入，再回到网页查看状态。通过这个小项目，我把前端与合约的关系走了一遍。',
   repo:'whitelist-Dapp',color:'#cfb2ff'}
];
const q=encodeURIComponent(author);
export const channels=[
 {id:'redbook',name:'小红书',en:'REDNOTE',color:'#ff3552',light:'#ff99a1',action:'在小红书搜索',url:'https://www.xiaohongshu.com/search_result?keyword='+q+'&type=51',guide:'打开小红书，搜索「'+author+'」，选择「用户」。'},
 {id:'douyin',name:'抖音',en:'DOUYIN',color:'#171923',light:'#70f0e6',action:'在抖音搜索',url:'https://www.douyin.com/search/'+q+'?type=user',guide:'打开抖音，搜索「'+author+'」，选择「用户」。'},
 {id:'weixin',name:'视频号',en:'CHANNELS',color:'#fa922f',light:'#ffbf7e',guide:'打开微信的「发现」→「视频号」，点右上角的搜索，粘贴账号名。'},
 {id:'bilibili',name:'B 站',en:'BILIBILI',color:'#199fd3',light:'#7edafa',action:'在 B 站搜索',url:'https://search.bilibili.com/upuser?keyword='+q,guide:'打开哔哩哔哩，搜索「'+author+'」，选择「用户」。'}
];
// Shared stage coordinates for raycasting, the walking graph and low-power mode.
export const screenKey='screening';
export const monitorPose={x:-4.99,y:1.64,z:.21,yaw:.58,tilt:-.105};
export const tvOffsets=channels.map((_,i)=>[i%2===0?-.729:.729,i<2?2.32:1.082,.43]);
export const studioObjects=[{id:screenKey,name:'作品放映厅',category:'独立开发',p:[-1.18,4.225,-4.036]},
 ...channels.map((ch,i)=>{
   const [x,y,z]=tvOffsets[i],c=Math.cos(monitorPose.yaw),s=Math.sin(monitorPose.yaw);
   return {id:ch.id,name:ch.name+' · '+author,category:'我的频道',p:[monitorPose.x+c*x+s*z,monitorPose.y+y,monitorPose.z-s*x+c*z]};
 })];
export const studioIds=new Set(studioObjects.map(o=>o.id));
export const pad=n=>String(n).padStart(2,'0');
