// Portable Playwright capture utility. Pass a page that you control.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
export async function compare(page,{variants,times,dir='captures/check',tolerance=1}){
 assert.ok(variants.length>1 && times.length>=3 && times.every(Number.isFinite))
 assert.equal(new Set(variants).size,variants.length)
 await mkdir(dir,{recursive:true})
 const rows=[],failures=[]
 for(const variant of variants){
  assert.match(variant,/^[a-zA-Z0-9_-]+$/)
  for(const [index,time] of times.entries()){
   const [state,url,phone,w,h]=await page.evaluate(async args=>{
    const state=await window.captureFrame(...args)
    const c=document.querySelector('canvas'),small=document.createElement('canvas')
    small.width=384;small.height=Math.round(c.height*384/c.width)
    small.getContext('2d').drawImage(c,0,0,small.width,small.height)
    return [state,c.toDataURL(),small.toDataURL(),c.width,c.height]
   },[variant,time])
   const file=dir+'/'+variant+'-'+index
   for(const [suffix,data] of [['',url],['-phone',phone]])await writeFile(file+suffix+'.png',Buffer.from(data.split(',')[1],'base64'))
   const {anchors,camera,checks}=state
   if(!anchors?.length||!anchors.every(a=>a.length===2&&a.every(Number.isFinite))||!camera?.length||!camera.every(Number.isFinite))throw Error('Invalid camera or anchors')
   const row={variant,time,w,h,state}
   const ref=rows[index];rows.push(row)
   if(ref){
    const base=ref.state
    if(w!==ref.w||h!==ref.h||JSON.stringify(camera)!==JSON.stringify(base.camera))failures.push(file+' camera or size changed')
    if(anchors.length!==base.anchors.length||anchors.some(([x,y],i)=>Math.hypot(x-base.anchors[i][0],y-base.anchors[i][1])>tolerance))failures.push(file+' anchors moved')
   }
   for(const [key,pass] of Object.entries(checks??{}))if(pass!==true)failures.push(file+' '+key)
  }
 }
 await writeFile(dir+'/comparison.json',JSON.stringify({rows,failures},null,2))
 assert.deepEqual(failures,[])
 return rows
}
