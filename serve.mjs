import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const defaultURL=new URL('./dist/index.html',import.meta.url)
const port=Number(process.env.PORT||3000)
createServer(async(req,res)=>{
  const path=req.url?.split('?')[0]
  if(!['/','/index.html','/download'].includes(path)||!['GET','HEAD'].includes(req.method)) {
    res.writeHead(404);res.end();return
  }
  try {
    const page=await readFile(defaultURL)
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Length',page.length)
    if(path==='/download') res.setHeader('Content-Disposition','attachment; filename="yinian-wanshi.html"')
    res.end(req.method==='HEAD'?null:page)
  } catch {res.writeHead(503);res.end('Build the game first.')}
}).listen(port,'0.0.0.0',()=>console.log('Listening on 0.0.0.0:'+port))
