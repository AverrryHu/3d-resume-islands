const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const esbuild=require('esbuild');
async function main(){
 const out=path.join(__dirname,'dist'),src=path.join(__dirname,'src');fs.mkdirSync(out,{recursive:true});
 const art=fs.readdirSync(src).filter(n=>/^space-.*\.(png|webp)$/.test(n)).concat(['avatar-strip.webp','deep-space.webp']);
 const images={};
 for(const file of art){
  const bytes=fs.readFileSync(path.join(src,file)),ext=path.extname(file).slice(1),stem=path.basename(file,'.'+ext);
  if(ext==='webp'&&bytes.toString('ascii',8,12)!=='WEBP')throw Error(file);
  if(ext==='png'&&bytes.toString('ascii',1,4)!=='PNG')throw Error(file);
  images[stem]='data:image/'+ext+';base64,'+bytes.toString('base64');
 }
 if(art.length<13||!images['space-action']||!images['space-suit'])throw Error('Missing artwork');
 const bundle=await esbuild.build({entryPoints:[path.join(src,'app.js')],bundle:true,write:false,minify:true,charset:'utf8',target:'es2022',platform:'browser',format:'iife',metafile:true,legalComments:'inline'});
 let html=fs.readFileSync(path.join(src,'index.html'),'utf8');
 const css=['style.css','studio-gallery.css'].map(name=>fs.readFileSync(path.join(src,name),'utf8')).join('\n');
 const code=bundle.outputFiles[0].text;
 const deps=Object.keys(bundle.metafile.inputs);
 if(deps.some(s=>/(?:ocean-world|boat|fallback-ocean|map-still|map-flow)\.js$/.test(s)))throw Error('Marine scene included');
 const globals='globalThis.ATLAS_FILES='+JSON.stringify(images)+';globalThis.ATLAS_SKY_URL=globalThis.ATLAS_FILES["deep-space"];';
 html=html.replace('<link rel="stylesheet" href="./style.css"><link rel="stylesheet" href="./studio-gallery.css">',()=>'<style>'+css+'</style><script>'+globals+'</script>').replace('<script type="module" src="./app.js"></script>',()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>\n<!-- '+fs.readFileSync(path.join(src,'three-LICENSE.txt'),'utf8')+' -->');
 for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
 if(/(?:<link[^>]*href|<script[^>]*src|<img[^>]*src)=["']\.\//.test(html))throw Error('Missing inlined reference');
 const target=path.join(out,'index.html');
 fs.writeFileSync(target,html);
 console.log(JSON.stringify({file:target,images:art.length,modules:deps.length,bytes:Buffer.byteLength(html)}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
