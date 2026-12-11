import {mkdir,rm,copyFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const output=join(root,'dist');
const assets=[
  'index.html','app.js','assistant-editor.js','db.js','vcs.js','zip.js','selftest.js',
  'analyzer.js','patch.js','learning.js','learning-ui.js','raptor-core.js','github-import.js',
  'security.js','welcome.js','workspace-ui.js','sw.js','manifest.json','raptor.css',
  'raptor-predator-core.css','raptor-mark.svg','raptor-predator-core.svg','raptor-maskable.svg',
  'raptor-predator-core-192.png','raptor-predator-core-512.png'
];

await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for(const asset of assets)await copyFile(join(root,asset),join(output,asset));
await writeFile(join(output,'.nojekyll'),'');
console.log('Cloudflare Pages: '+assets.length+' recursos estáticos preparados en dist/.');
