/**
 * Optional check for people making their own version. Print filenames and
 * categories only. Never print the user's contact details or read the original CV.
 */
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,relative} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const matchers=[
  ['示例作者或账号',/avery\s*(?:hu|胡同学)|averrryhu|averyhu\.world|avery-classic-exhibits|['"]Avery['"]|AVERY\s{2,}/i],
  ['原作者的产品链接或名称',/onlysubs\.netlify|taojiu\.netlify|avery-motion-atlas|动效厨房|逃酒模拟器/],
  ['示例学校或个人经历',/港大|香港大学|字节跳动|在快手|加入阿里|小红书校招/],
  ['本机文件路径',/\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/|[A-Za-z]:\\Users\\|file:\/\//],
  ['疑似不宜发布的字段',/身份证号|家庭住址|手机号码|个人电话|gh[pousr]_[a-zA-Z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/]
];
const originals=[
  'd09e099d481600d46681507f733874737865773d1cdf7915ee42fb7c3e3a50ec',
  '5ebd35c449386f5fd1672689afe10af8e37e26d959ec8532f25f8c629c29b44b',
  'bdb4e77733241b7185a68ae95f051c82821e2d72cc478dfda3c09ba6e7781822',
  '765bf840abf5582822efe81861554680b5b175160cb4b7a7f23e59c0253db065'
];
const issues=[];
function scan(file){
  if(!/\.(?:html|js|mjs|css|json)$/i.test(file)||/three\.[^/]+\.min\.js$/.test(file))return;
  const text=readFileSync(file,'utf8').replace(/data:image\/[^;]+;base64,[a-zA-Z0-9+/=]+/g,'');
  const found=matchers.filter(([,regex])=>regex.test(text)).map(([name])=>name);
  if(found.length)issues.push(relative(root,file)+' — '+found.join('、'));
}
const src=resolve(root,'src');
for(const name of readdirSync(src,{recursive:true}))scan(resolve(src,name));
const out=resolve(root,'dist/index.html');
if(existsSync(out))scan(out);else issues.push('dist/index.html 尚未生成');
for(const [i,hash] of originals.entries()){
  const file=resolve(src,'space-island-'+i+'.webp');
  if(existsSync(file)&&createHash('sha256').update(readFileSync(file)).digest('hex')===hash){
    issues.push(relative(root,file)+' — 仍为原版岛屿，请复核轻量版和航线图');
  }
}
if(issues.length){
  console.log('本检查只用于个人改编版。原版会命中，请逐项确认是否需要替换。');
  for(const issue of issues)console.log('  '+issue);
  process.exitCode=1;
}else console.log('未发现已知示例标记。仍需人工核对文本、链接、图像、简历事实和待提交文件。');
