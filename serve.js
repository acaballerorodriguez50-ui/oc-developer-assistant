// Servidor estático mínimo para pruebas locales (http://localhost = contexto seguro)
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]),port=+process.argv[3]||8123,pre=(process.argv[4]||'').replace(/\/$/,'');
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.md':'text/markdown'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(pre){if(u===pre){s.writeHead(301,{location:pre+'/'});return s.end()}if(!u.startsWith(pre+'/')){if(u.startsWith('/oxido-y-ceniza/')){s.writeHead(200,{'content-type':'text/html'});return s.end('<h1>juego</h1>')}s.writeHead(404);return s.end('no')}u=u.slice(pre.length)}if(u.endsWith('/'))u+='index.html';
 const f=path.join(root,path.normalize(u));if(!f.startsWith(root)){s.writeHead(403);return s.end()}
 fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('no')}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});s.end(d)})}).listen(port,()=>console.log('listo',port));
