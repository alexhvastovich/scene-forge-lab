import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const allowed = new Set(['index.html','study.html','advanced.js','people.js','landscape.js','houses.js','water.js','revision.js','scene.js','game.js','batch.js','audio.js','harness.js','preview.jpg','node_modules/three/build/three.module.js','node_modules/three/build/three.core.js'])
export function serve(port=8080) {
 return createServer(async(req,res)=>{
  const name=req.url.split('?')[0].slice(1)||'index.html'
  if(!allowed.has(name))return res.writeHead(404).end()
  try{
   const data=await readFile(new URL(name,import.meta.url))
   res.setHeader('Content-Type',name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.jpg')?'image/jpeg':'text/javascript')
   res.end(data)
  }catch{res.writeHead(404).end()}
 }).listen(port,'127.0.0.1',function(){console.log('http://127.0.0.1:'+this.address().port)})
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url))serve(Number(process.env.PORT||8080))
