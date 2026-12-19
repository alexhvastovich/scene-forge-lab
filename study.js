import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {serve} from './serve.js'
import {compare} from './compare.js'

const server=serve(0)
await once(server,'listening')
const errors=[],dir='captures/check'
const variants=['basic','detailed','fixed','revised']
const times=[2.875,3.125,3.625]
let browser
try{
  browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu']})
  const page=await browser.newPage({viewport:{width:1280,height:960}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text())})
  await page.goto('http://127.0.0.1:'+server.address().port+'/study.html')
  await page.waitForFunction(()=>typeof window.captureFrame==='function',null,{timeout:15000})
  const rows=await compare(page,{variants,times,dir,tolerance:1})
  for(const {variant,time,state,w,h} of rows){
    assert.deepEqual([w,h],[1920,1080])
    assert.equal(state.visible,time===3.125)
    if(time!==3.125)continue
    console.log(variant,'hit',state.hit,'light',state.lamp??'none','horizontal error',state.offset??'n/a')
    if(variant==='detailed'){
      assert.ok(Math.abs(state.offset-4.34)<1e-5,'Expected misplaced light in detailed control')
      await page.evaluate(()=>window.captureFrame('detailed',3.125))
      await page.screenshot({path:dir+'/viewer.png'})
    }
  }
  // Move the strike, then restore it. A hard-coded center fails this test.
  const probes=[]
  for(const variant of ['fixed','revised']){
    for(const x of [1,0]){
      const state=await page.evaluate(([v,x])=>window.captureFrame(v,3.125,x),[variant,x])
      probes.push({variant,x,state})
    }
  }
  await writeFile(dir+'/movement.json',JSON.stringify(probes,null,2))
  for(const {variant,x,state} of probes){
    assert.equal(state.hit[0],x)
    assert.ok(Object.values(state.checks).every(v=>v===true),variant+' did not track the moved strike')
    assert.ok(Math.hypot(state.waterXZ[0]-x,state.waterXZ[1]-4)<1e-6)
  }
  console.log('Passed: matched cameras, anchors, timing and expected detailed control.')
  console.log('Passed: light, glow and water followed the bolt +1 unit and back in both corrections.')
  if(process.argv.includes('--movie')){
    const movie=dir+'/movie'
    await mkdir(movie,{recursive:true})
    for(const v of variants)for(let j=0;j<96;j++){
      const url=await page.evaluate(([v,j])=>{
        window.captureFrame(v,j/24)
        return document.querySelector('canvas').toDataURL('image/jpeg',.97)
      },[v,j])
      await writeFile(movie+'/'+v+'-'+String(j).padStart(3,'0')+'.jpg',Buffer.from(url.split(',')[1],'base64'))
    }
  }
  if(process.argv.includes('--details')){
    const out=dir+'/details'
    await mkdir(out,{recursive:true})
    for(const [name,x,y,z] of [['wizard',645,607,4],['friends',1445,545,3.4],['trees',245,230,2.3],['roof',463,255,2.65],['grass',515,734,3.2],['river',960,845,2.4],['bridge',960,560,2.6]]){
      for(const i of [1,3]){
        const count=i===3&&['wizard','friends','river','grass'].includes(name)?96:1
        for(let j=0;j<count;j++){
          const url=await page.evaluate(args=>{
            window.detail(...args)
            return document.querySelector('canvas').toDataURL('image/jpeg',.97)
          },[i,j/24,x,y,z])
          await writeFile(out+'/'+name+'-'+i+'-'+j+'.jpg',Buffer.from(url.split(',')[1],'base64'))
        }
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('See '+dir+' for screenshots, phone previews and checks.')
}finally{
  if(errors.length)console.error(errors)
  await browser?.close()
  server.close()
}
