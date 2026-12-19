

import * as T from './node_modules/three/build/three.module.js'

import {build} from './scene.js'

const canvas=document.querySelector('canvas'),slider=document.querySelector('input')

const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})

const W=Number(new URLSearchParams(location.search).get('width'))||1600,H=W*9/16

r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap

const versions=[build(false),build(true,!location.search.includes('unbatched'))]

r.setScissorTest(true)

function render(t,s,state){

 const cut=Math.round(W*s)

 versions.forEach(({scene,camera,frame},i)=>{

 const w=i?W-cut:cut

 if(!w)return

 frame(t,state);r.setScissor(i?cut:0,0,w,H);r.render(scene,camera)

 })

 if(cut>0&&cut<W){r.setScissor(cut-1,0,2,H);r.setClearColor(0xffffff);r.clear()}

}

import {fresh,step,replay} from './game.js'

const frames=replay(),keys=new Set(),$=id=>document.getElementById(id)

let now=0,last=performance.now(),running=!location.search.includes('capture'),mode='demo',g=fresh(),aim=null

let count=0,stamp=last,fps=0

import {sound} from './audio.js'
const listen=sound($('sound'))
function show(){

 const state=mode==='game'?g:mode==='demo'?frames[Math.floor(now*24)%336]:null

 listen(state,running,now)
 render(state?.t??now,+slider.value/100,state)

 const label=mode==='game'?'LIVE':mode==='demo'?'REPLAY':'INSPECT'

 $('hud').textContent=state?[label,state.hp?'HP '+state.hp+'/5':'DEFEAT',state.score===12?'BRIDGE SAVED':'WISPS '+state.score+'/12',fps+' FPS'].join('   |   '):'SCENE INSPECTOR'

}

function tick(ms){

 const dt=Math.min((ms-last)/1000,.1);last=ms

 if(running){

  now+=dt

  if(mode==='game'){

   const n=Math.ceil(dt*120)

   for(let i=0;i<n;i++)step(g,dt/n,keys.has('KeyD')-keys.has('KeyA'),keys.has('KeyS')-keys.has('KeyW'),!!aim||keys.has('Space'),aim)

   aim=null

  }

  count++;if(ms-stamp>=750){fps=Math.round(count*1000/(ms-stamp));stamp=ms;count=0}

  show()

 }

 requestAnimationFrame(tick)

}

slider.oninput=show

function set(v){running=v;$('play').textContent=v?'Pause':'Play';show()}

$('play').onclick=()=>set(!running)

$('strike').onclick=()=>{mode='inspect';now=3.125;set(false)}

$('reset').onclick=()=>{mode='inspect';now=0;set(true)}

$('game').onclick=()=>{mode='game';g=fresh();aim=null;now=0;slider.value=0;set(true)}

$('demo').onclick=()=>{mode='demo';now=0;slider.value=50;set(true)}

$('swap').onclick=()=>{slider.value=+slider.value>=50?0:100;show()}

window.onkeydown=e=>{

 if(e.code==='KeyG'&&!e.repeat)$('swap').click()

 if(mode==='game'&&['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)){e.preventDefault();keys.add(e.code)}

}

window.onkeyup=e=>keys.delete(e.code)

window.onblur=()=>keys.clear()

canvas.onpointerdown=e=>{

 if(mode!=='game'||!running)return

 const box=canvas.getBoundingClientRect()

 aim={x:g.x*.46+((e.clientX-box.left)/box.width-.5)*22/1.32,z:(g.z-1)*.45+((e.clientY-box.top)/box.height-.5)*12.375/1.32*Math.hypot(20,24)/20}

}

show();requestAnimationFrame(tick);window.draw=render

window.drawGame=(i,s)=>{const state=frames[i];render(state.t,s,state);return state}

window.metrics=(i,s)=>{window.drawGame(i,s);return {...r.info.render}}

