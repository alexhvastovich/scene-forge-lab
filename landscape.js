// Additional art only. Apply after improve() and revise(scene,T,true).
export function landscape(scene,T){
  let seed=77051
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const pick=a=>a[Math.floor(random()*a.length)]
  const tau=Math.PI*2, {sin,cos}=Math
  const roots=[], ground=[]
  for(const mesh of scene.children){
    const color=mesh.material?.color?.getHex()
    if(color===0x1a5350)roots.push([mesh.position.x,mesh.position.z,mesh.scale.y/.86])
    if(color===0x385b61)ground.push(mesh)
    // Only replace world-level foliage and the old straight dirt strips.
    if([0x1a5350,0x266964,0x195255,0x664432,0x976472,0xc8987a,
        0x318072,0x2c5950,0x436661,0x335965,0xe79d60,0x978af1].includes(color))mesh.visible=false
  }
  const road=x=>1+.62*sin((Math.abs(x)-3)*.83)*Math.min(1,Math.max(0,(Math.abs(x)-3)*.44))*(x<0?1:-1)
  const inPath=(x,z)=>Math.abs(z-road(x))<.94
  // Paint both banks at world scale, with overlapping dry-brush marks.
  for(const bank of ground){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=2048
    const ctx=canvas.getContext('2d')
    ctx.scale(1024/13,2048/36)
    ctx.translate(6.5-bank.position.x,18)
    ctx.fillStyle='#367461';ctx.fillRect(bank.position.x-6.5,-18,13,36)
    for(let i=0;i<32000;i++){
      const x=bank.position.x+13*(random()-.5), z=random()*23-11
      const sun=sin(x*2+cos(z*1.7))+sin(z*3.2+x*.76)+random()
      ctx.globalAlpha=.24+random()*.33
      ctx.fillStyle=sun>1?pick(['#82aa50','#b4b85b','#579862']):pick(['#194d50','#387d57','#456b42'])
      const w=i<4000?.12+random()*.76:.025+random()*.14
      ctx.beginPath();ctx.ellipse(x,z,w,w*.48,.4*sin(x+z),0,tau);ctx.fill()
    }
    ctx.globalAlpha=1
    for(const [w,c] of [[2.16,'#57724a'],[1.98,'#755f52'],[1.83,'#55464a']]){
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
      for(let i=0;i<301;i++){
        const x=bank.position.x-7+i*.05
        ctx.lineTo(x,road(x))
      }
      ctx.stroke()
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    bank.material=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x757e77})
  }
  const clock={value:0}
  const dummy=new T.Object3D(), up=new T.Vector3(0,1,0)
  function batch(geometry,emission=0,wind=0,shade=true){
    const list=[]
    function add(x,y,z,sx,sy,sz,color,ry=0,rz=0){
      dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz)
      dummy.rotation.set(0,ry,rz,'YXZ')
      dummy.updateMatrix();list.push([dummy.matrix.clone(),new T.Color(color)])
    }
    function branch(a,b,r,color){
      const start=new T.Vector3(...a), end=new T.Vector3(...b)
      const v=end.clone().sub(start)
      dummy.position.lerpVectors(start,end,.5)
      dummy.scale.set(r,v.length(),r);dummy.quaternion.setFromUnitVectors(up,v.normalize())
      dummy.updateMatrix();list.push([dummy.matrix.clone(),new T.Color(color)])
    }
    function finish(){
      if(!list.length)return
      const mat=new T.MeshLambertMaterial({flatShading:true,side:wind?T.DoubleSide:T.FrontSide})
      mat.onBeforeCompile=s=>{
        s.uniforms.windTime=clock
        s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.x += '+wind.toFixed(4)+' * max(position.y,0.) * sin(windTime + instanceMatrix[3].x*1.7 + instanceMatrix[3].z*2.4);')
        s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * '+emission.toFixed(4)+';')
      }
      mat.customProgramCacheKey=()=>[wind,emission].join('/')
      const m=new T.InstancedMesh(geometry,mat,list.length)
      list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
      m.castShadow=shade;m.receiveShadow=true
      scene.add(m)
    }
    return {add,branch,finish}
  }
  const timber=batch(new T.CylinderGeometry(.28,.51,1,7),.17)
  const crown=batch(new T.DodecahedronGeometry(.5),.32)
  const leaf=batch(new T.IcosahedronGeometry(.5),.46,.14,false)
  const stone=batch(new T.CylinderGeometry(.48,.53,1,8),.28,0,false)
  const flower=batch(new T.IcosahedronGeometry(.5),1.18,0,false)
  const tuftGeo=new T.BufferGeometry()
  const verts=[]
  for(let i=-2;i<=2;i++){
    const x=i*.146,z=.15*sin(4*i),y=1-Math.abs(i)*.18
    verts.push(x-.085,0,z,x+.085,0,z,x*1.96+.13,y,z+.16)
  }
  tuftGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));tuftGeo.computeVertexNormals()
  const grass=batch(tuftGeo,.5,.19,false)
  for(const side of [-1,1]){
    for(let row=-2;row<=2;row++){
      let d=2.56+.14*(row%2)
      while(d<11.5){
        const w=.33+.3*random(),x=side*(d+w*.5)
        const slope=(road(x+.01)-road(x-.01))*50
        stone.add(x,.016+random()*.012,road(x)+row*.36+(random()-.5)*.061,
          w*1.04,.07,.375+random()*.038,pick([0xab8676,0xcaa683,0xba9381,0xa7958b,0x98878b]),-Math.atan(slope)+random()*.15)
        d+=w+.004
      }
    }
  }
  const grassColors=[0x387649,0x5ea54d,0x86ac44,0x35946b,0x82bb64,0x468356]
  for(let i=0;i<6200;i++){
    const x=(i%2?1:-1)*(2.58+random()*8.72),z=random()*20-10
    if(inPath(x,z)||Math.hypot(x+3.6,z-2.55)<.63)continue
    const near=Math.abs(x)<3.16
    const h=(.085+.29*random()**2)*(near?1.5:1)
    grass.add(x,0,z,h*.98,h,h,pick(grassColors),random()*tau)
    if(random()<(near?.16:.022)){
      const color=pick([0xff8372,0xffc33d,0xf5b8f6,0xbc99ff,0xffedcf])
      for(let k=0;k<3;k++){
        const X=x+random()*.24-.12,Z=z+random()*.24-.12,Y=.13+random()*.22
        grass.add(X,0,Z,.1,Y,.09,0x53994e,random()*tau)
        for(let p=0;p<4;p++)flower.add(X+.034*cos(p*1.57),Y,Z+.034*sin(p*1.57),.062,.053,.065,color)
        flower.add(X,Y+.024,Z,.049,.045,.049,0xffda57)
      }
    }
  }
  const palettes=[
    [0x124445,0x206352,0x34865d,0x65ae59,0xb1c761],
    [0x263e47,0x226052,0x368759,0x6d9f47,0xb1ba4a],
    [0x5b324e,0x984459,0xbc5553,0xe07b48,0xffb454],
    [0x174454,0x206468,0x33927a,0x64b778,0x96d46a]
  ]
  roots.forEach(([x,z,h],index)=>{
    const palette=palettes[[0,1,2,2,3,1,3,0][index]??0]
    const size=h*(index===2?.84:1)
    const lean=(random()-.5)*.13*size
    const bark=0x764437
    timber.branch([x,0,z],[x+lean,h*.7,z],size*.14,bark)
    for(let j=0;j<5;j++){
      const a=j*tau/5
      timber.branch([x,h*.15,z],[x+.19*size*cos(a),0,z+.19*size*sin(a)],size*.073,0x633836)
    }
    for(let j=0;j<12;j++){
      const a=j*2.4+index,r=j<10?(.123+random()*.11)*size:.053*size
      const X=x+lean+r*cos(a), Z=z+r*sin(a)
      const Y=h*(.48+j*.035+random()*.085)
      const bend=[x+lean*.65+r*cos(a)*.65,Y-size*.18,z+.65*r*sin(a)]
      timber.branch([x+lean*.3,Y-size*.31,z],bend,size*.057,bark)
      timber.branch(bend,[X,Y,Z],size*.044,0x965a40)
      const w=size*(.262+random()*.106),tone=j<5?0:j<10?1:2
      crown.add(X,Y,Z,w,w*.84,w,palette[tone],a)
      for(let k=0;k<13;k++){
        const b=k*2.4,R=w*(.26+random()*.18),lift=random()*.48
        const xx=X+R*cos(b),yy=Y+w*(lift-.087),zz=Z+R*sin(b)
        const c=tone+(lift>.2?1:0)
        crown.add(xx,yy,zz,w*.42,w*.37,w*.44,palette[c],b)
        for(let n=0;n<5;n++){
          const f=b+n*1.14
          leaf.add(xx+w*.155*cos(f),yy+w*(.05+random()*.14),zz+w*.155*sin(f),w*.19,w*.093,w*.13,
            palette[Math.min(4,c+(random()>.3?1:0))],f,random()-.5)
        }
      }
    }
  })
  for(const b of [timber,crown,leaf,stone,flower,grass])b.finish()
  return t=>{clock.value=(t%4)*Math.PI/2}
}
