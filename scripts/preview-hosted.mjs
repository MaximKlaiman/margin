import http from 'node:http';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/server/index.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const server=http.createServer(async(req,res)=>{try{if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end('Preview does not make paid generation requests.');return;}const response=await worker.fetch(new Request('http://127.0.0.1:4174'+req.url,{method:req.method,headers:req.headers}),{OPENAI_API_KEY:'preview-readiness-only'});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('Preview error');}});server.listen(4174,'127.0.0.1',()=>console.log('Hosted reader preview: http://127.0.0.1:4174/reader/'));
