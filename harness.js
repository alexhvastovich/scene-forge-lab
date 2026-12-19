
import * as T from './node_modules/three/build/three.module.js'
import {build} from './scene.js'
const canvas=document.querySelector('canvas'),slider=document.querySelector('input')
const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
const W=Number(new URLSearchParams(location.search).get('width'))||1600,H=W*9/16
r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const versions=[build(false),build(true)]
r.setScissorTest(true)
function render(t,s){
 const cut=Math.round(W*s)
 versions.forEach(({scene,camera,frame},i)=>{
 const w=i?W-cut:cut
 if(!w)return
 frame(t);r.setScissor(i?cut:0,0,w,H);r.render(scene,camera)
 })
 if(cut>0&&cut<W){r.setScissor(cut-1,0,2,H);r.setClearColor(0xffffff);r.clear()}
}
let now=0,last=performance.now(),running=!location.search.includes('capture')
function show(){render(now,+slider.value/100)}
function tick(ms){if(running){now+=(ms-last)/1000;show()}last=ms;requestAnimationFrame(tick)}
slider.oninput=show
const btn=document.getElementById('play')
function set(v){running=v;btn.textContent=v?'Pause':'Play';show()}
btn.onclick=()=>set(!running)
document.getElementById('strike').onclick=()=>{now=3.12;set(false)}
document.getElementById('reset').onclick=()=>{now=0;set(true)}
show();requestAnimationFrame(tick);window.draw=render
