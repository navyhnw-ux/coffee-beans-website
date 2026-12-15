import {build} from 'esbuild';
import {readFile,mkdir,cp,rm} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url)),out=join(root,'release-wechat');
await rm(out,{recursive:true,force:true});
await cp(join(root,'wechat'),out,{recursive:true});
await mkdir(join(out,'lib'),{recursive:true});
const portable={name:'native-runtime',setup(b){b.onLoad({filter:/\/(core|archive)\.mjs$/},async args=>{
let contents=await readFile(args.path,'utf8');
if(args.path.endsWith('/core.mjs'))contents=contents.replaceAll('points.at(-1)','points[points.length-1]');
else contents=contents.replace('new TextEncoder().encode(JSON.stringify(result)).length',"encodeURIComponent(JSON.stringify(result)).replace(/%[0-9A-F]{2}/gi,'x').length");
return {contents,loader:'js'};
})}};
await build({stdin:{contents:"export * from './core.mjs';export * from './archive.mjs';",resolveDir:root,sourcefile:'wechat-shared.mjs'},bundle:true,format:'cjs',platform:'neutral',target:'es2017',outfile:join(out,'lib','coffee.js'),plugins:[portable],legalComments:'none'});
console.log('Built native WeChat candidate in release-wechat. Import project.config.json in WeChat DevTools; real AppID and device acceptance required.');
