// Serves a built site with gzip, like the production host, and sends /api/ to a local API (scripts/local-api.cjs).
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib')
function serve(dir,port,apiPort){
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.json':'application/json','.xml':'application/xml','.txt':'text/plain'}
http.createServer((req,res)=>{
  const u=new URL(req.url,'http://x')
  if(u.pathname.startsWith('/api/')&&apiPort){const p=http.request({host:'127.0.0.1',port:apiPort,path:req.url,method:req.method,headers:req.headers},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});p.on('error',()=>{res.writeHead(502);res.end('{}')});req.pipe(p);return}
  let f=path.join(dir,path.normalize(decodeURIComponent(u.pathname)))
  if(!f.startsWith(dir)){res.writeHead(404);res.end();return}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html')
  if(!fs.existsSync(f))f=path.join(dir,'index.html')
  const ext=path.extname(f),body=fs.readFileSync(f)
  const h={'content-type':types[ext]||'application/octet-stream','cache-control':f.includes('/assets/')?'public,max-age=31536000,immutable':'public,max-age=0'}
  if(/gzip/.test(req.headers['accept-encoding']||'')&&/html|javascript|css|svg|json|xml/.test(h['content-type'])){h['content-encoding']='gzip';res.writeHead(200,h);res.end(zlib.gzipSync(body))}else{res.writeHead(200,h);res.end(body)}
}).listen(port,()=>console.log(`site on http://localhost:${port}`))
}
module.exports={serve}
