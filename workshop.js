import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {mkdir,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {serve} from './serve.js'
const out='captures/workshop',offline=process.argv.includes('--offline')
const server=offline?null:serve(0)
if(server)await once(server,'listening')
const errors=[]
let browser
try{
 await mkdir(out,{recursive:true})
 browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu']})
 const p=await browser.newPage({viewport:{width:1280,height:1040},offline})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text())})
 await p.goto(offline?pathToFileURL('Village.html').href:'http://127.0.0.1:'+server.address().port+'/study.html')
 await p.waitForFunction(()=>!!window.workshop,null,{timeout:15000})
 const ref=await p.evaluate(()=>window.captureFrame('revised',1))
 const rows=[]
 const seen=new Set()
 for(const [name,mask] of Object.entries({base:0,people:1,landscape:2,houses:4,water:8,all:15})){
  const [state,data]=await p.evaluate(m=>[window.workshop(m,1),document.querySelector('canvas').toDataURL()],mask)
  assert.deepEqual(state.anchors,ref.anchors)
  assert.deepEqual(state.camera,ref.camera)
  assert.ok(Object.values(state.checks).every(Boolean))
  assert.ok(!seen.has(data),'Duplicate image for '+name)
  seen.add(data)
  await writeFile(out+'/'+name+'.png',Buffer.from(data.split(',')[1],'base64'))
  rows.push({name,mask,state})
  if(mask===15)await p.screenshot({path:out+'/controls.png',fullPage:true})
 }
 for(const box of await p.locator('#layers input').all()){
   await box.uncheck()
   assert.equal(await box.isChecked(),false)
 }
 assert.ok(await p.evaluate(()=>document.querySelector('canvas').toDataURL())===[...seen][0],'Foundation mismatch')
 await p.getByText('Full village',{exact:true}).click()
 // Transparent mesh ordering can produce a few differing edge pixels across builds.
 const difference=await p.evaluate(async url=>{
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=1920;c.height=1080
  const img=new Image();img.src=url;await img.decode()
  ctx.drawImage(img,0,0)
  const a=ctx.getImageData(0,0,c.width,c.height).data
  ctx.drawImage(document.querySelector('canvas'),0,0)
  const b=ctx.getImageData(0,0,c.width,c.height).data
  let e=0
  for(let j=0;j<a.length;j++)e+=Math.abs(a[j]-b[j])
  return e/(1920*1080*3)
 },[...seen][5])
 console.log('Mean absolute channel difference',difference)
 assert.ok(difference<.1,'Full village differs from all layers')
 assert.deepEqual(errors,[])
 await writeFile(out+'/layers.json',JSON.stringify(rows,null,2))
 console.log('Six distinct images, matching camera and anchors. UI toggles restored the foundation and full scene.')
}finally{if(errors.length)console.error(errors);await browser?.close();server?.close()}
