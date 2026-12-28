import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const root=fileURLToPath(new URL('..',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.pdf':'application/pdf','.wasm':'application/wasm'};
const files=['reader.html','reader.css','reader.js','sidepanel.html','panel.css','panel.js','shared.js','reuse.js','sample.pdf'];
async function walk(dir){for(const file of await readdir(path.join(root,'extension',dir),{withFileTypes:true})){const name=dir+'/'+file.name;if(file.isDirectory())await walk(name);else files.push(name);}}
await walk('vendor');
const assets={};
function hostedSource(file,source){
 if(file==='shared.js')return source.replace("export const BRIDGE='http://127.0.0.1:4173';","export const BRIDGE=location.origin;");
 if(file==='panel.js')return source.replace('● Local helper connected. Ready when you are.','● Image generation connected. Ready when you are.').replace('The helper is running, but its API key is unavailable.','Image generation is temporarily unavailable.').replace('Start Margin Helper.command on your Mac, then check the connection again.','Could not connect. Check your internet connection, then try again.').replace('The helper returned an invalid response. Check its Terminal window.','The server returned an invalid response. Please try again.').replace('The local helper disconnected. Start Margin Helper.command again.','Could not connect to the image service. Check your connection and try again.');
 if(file==='sidepanel.html')return source.replace('Checking local helper…','Connecting to image generation…').replace('Reading a PDF? Open it in Margin’s reader above. Chrome’s built-in PDF highlights cannot be captured.','Highlight a passage in the PDF to load it here.').replace('PDFs stay on your Mac.','PDFs stay in your browser.').replace('A new scene sends the passage and notes to OpenAI and uses API credits.','A new scene sends the passage and notes to OpenAI and uses the owner’s API credits.');
 if(file==='reader.html')return source.replaceAll('your Mac','your computer').replace('Chrome will ask permission to download the PDF from that website. For restricted links, download the PDF yourself and use Open PDF.','Some websites block direct PDF links. If a link does not open, download the PDF and use Open PDF instead.');
 return source;
}
for(const file of files.sort()){
 let buffer=await readFile(path.join(root,'extension',file));const extension=path.extname(file);if(['.html','.css','.js'].includes(extension))buffer=Buffer.from(hostedSource(file,buffer.toString('utf8')));
 assets['/reader/'+file]={type:types[extension]||'application/octet-stream',data:buffer.toString('base64'),etag:'"'+createHash('sha256').update(buffer).digest('hex').slice(0,20)+'"'};
}
let source=await readFile(path.join(root,'worker/index.js'),'utf8');source=source.replace("import {sceneKey,reuseOrGenerate} from '../extension/reuse.js';",await readFile(path.join(root,'extension/reuse.js'),'utf8'));source=source.replace('export default {async fetch','const application = {async fetch');
source+='\nconst READER_ASSETS='+JSON.stringify(assets)+';\n';
source+=`export default {async fetch(request,env,ctx){const path=new URL(request.url).pathname;if(path==='/reader')return Response.redirect(new URL('/reader/',request.url),302);const file=path==='/reader/'?'/reader/reader.html':path;const asset=Object.hasOwn(READER_ASSETS,file)?READER_ASSETS[file]:null;if(asset){if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});const headers={'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-cache',ETag:asset.etag,'Referrer-Policy':'same-origin'};if(request.headers.get('If-None-Match')===asset.etag)return new Response(null,{status:304,headers});const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));return new Response(request.method==='HEAD'?null:bytes,{headers});}if(path.startsWith('/reader/'))return new Response('Not found',{status:404});return application.fetch(request,env,ctx);}};\n`;
await mkdir(path.join(root,'dist/server'),{recursive:true});await writeFile(path.join(root,'dist/server/index.js'),source);
// Local builds do not require a private hosting project. Copy metadata only when supplied.
try {
 const manifest=await readFile(path.join(root,'.openai/hosting.json'));
 await mkdir(path.join(root,'dist/.openai'),{recursive:true});
 await writeFile(path.join(root,'dist/.openai/hosting.json'),manifest);
} catch(error) { if(error.code!=='ENOENT') throw error; }
console.log('Hosted reader built: '+files.length+' assets, '+(gzipSync(source).length/1024/1024).toFixed(2)+' MB compressed Worker.');
