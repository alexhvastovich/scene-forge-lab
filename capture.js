import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {once} from 'node:events'
import {serve} from './serve.js'
import assert from 'node:assert/strict'
const s=serve(0)
await once(s,'listening')
let b
try{
 b=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu']})
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e))
 await p.goto('http://127.0.0.1:'+s.address().port+'/?capture&width=1920')
 await p.waitForFunction(()=>window.draw!==undefined)
 await mkdir('captures',{recursive:true})
 const beats=[2.875,3.125,3.625]
const audit=process.argv.includes('--audit')
const count=audit?beats.length:process.argv.includes('--loop')?96:1
 for(let [name,split] of [['before',1],['after',0],['compare',.5]]){
  for(let i=0;i<count;i++){
   const data=await p.evaluate(([t,s])=>{
    window.draw(t,s)
    return document.querySelector('canvas').toDataURL('image/png').split(',')[1]
   },[audit?beats[i]:(3.125+i/24)%4,split])
   const buf=Buffer.from(data,'base64')
   assert(buf.length>10000,'Unexpectedly small frame')
   await writeFile('captures/'+name+'-'+(audit?'audit-':'')+String(i).padStart(3,'0')+'.png',buf)
  }
 }
}finally{await b?.close();s.close()}
