import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {serve} from './serve.js'
import {mkdir,writeFile} from 'node:fs/promises'
const server=serve(0)
await once(server,'listening')
let chrome
try{
 chrome=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu']})
 const page=await chrome.newPage()
 await mkdir('captures',{recursive:true})
 for(const [name,s,flags] of [['first',1,''],['detailed',0,'&unbatched'],['instanced',0,'']]){
  await page.goto('http://127.0.0.1:'+server.address().port+'/?capture&width=1920'+flags)
  const result=await page.evaluate(s=>{
   const {calls,triangles}=window.metrics(24,s)
   return {calls,triangles,image:document.querySelector('canvas').toDataURL().split(',')[1]}
  },s)
  console.log(name,result.calls,'draw calls,',result.triangles,'triangles')
  await writeFile('captures/'+name+'-24.png',Buffer.from(result.image,'base64'))
 }
}finally{await chrome?.close();server.close()}
