import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));const vendor=path.join(root,'extension/vendor');await mkdir(vendor,{recursive:true});const pdf=path.join(root,'node_modules/pdfjs-dist');
for(const [src,dest] of [['build/pdf.mjs','pdf.mjs'],['build/pdf.worker.mjs','pdf.worker.mjs'],['web/pdf_viewer.css','pdf_viewer.css'],['LICENSE','LICENSE'],['cmaps','cmaps'],['standard_fonts','standard_fonts'],['wasm','wasm']])await cp(path.join(pdf,src),path.join(vendor,dest),{recursive:true});
const {version}=JSON.parse(await readFile(path.join(pdf,'package.json'),'utf8'));await writeFile(path.join(vendor,'VERSION'),version+'\n');console.log('Extension ready: '+path.join(root,'extension')+' (PDF.js '+version+')');
