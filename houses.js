import {batch} from './batch.js'

// A deterministic art pass on top of revision.js. All dimensions are scene units.
export function houses(scene,T){
  let seed=741
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const pi=Math.PI, tau=pi*2
  // Distorted growth rings, fired clay glaze and granular lime wash.
  function texture(kind){
    const n=128, data=new Uint8Array(n*n*4)
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      let u=i/n,v=j/n
      if(kind==='rail')[u,v]=[v,u]
      const r=Math.hypot((u-.34)*2,v-.64)
      const f=u*70+Math.sin(v*6+u*5)*1.3+Math.sin(v*14)*.35+3*Math.exp(-55*r*r)
      let level=223+15*Math.sin(11*u)*Math.sin(14*v)+35*(rnd()-.5)
      if(kind==='wood'||kind==='rail')
        level=221+17*Math.sin(f)+12*Math.sin(2.7*f)+23*(rnd()-.5)-60*Math.exp(-120*r*r)-43*(Math.abs(Math.sin(f*.37))<.08)
      if(kind==='tile')
        level=198+42*u+17*Math.sin(v*14)+18*(rnd()-.5)-38*(v<.05||v>.95)
      const p=4*(j*n+i)
      data[p]=data[p+1]=data[p+2]=Math.max(0,Math.min(255,level));data[p+3]=255
    }
    const tex=new T.DataTexture(data,n,n)
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true
    return tex
  }
  const maps={};for(const k of ['wood','rail','lime','tile'])maps[k]=texture(k)
  const table=new Map()
  function mat(c,k){
    const key=c+'/'+k
    if(!table.has(key))table.set(key,typeof c==='string'?new T.MeshBasicMaterial({color:c}):
      new T.MeshLambertMaterial({color:c,map:maps[k]||null}))
    return table.get(key)
  }
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,12),stone=new T.DodecahedronGeometry(.5)
  function put(g,x,y,z,w,h,d,c,k,geo=cube){
    const m=new T.Mesh(geo,mat(c,k))
    m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m)
    m.castShadow=m.receiveShadow=typeof c==='number'
    return m
  }
  function link(g,a,b,w,c,k){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p)
    p.lerp(q,.5)
    const m=put(g,p.x,p.y,p.z,w,dir.length(),w,c,k,round)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  }
  // Round the exposed toe and curl the surface of each clay shingle.
  const shingle=new T.BoxGeometry(1,1,1,4,1,8),pos=shingle.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    pos.setXYZ(i,x-.12*Math.pow(z*2,4)*(x+.5),y+.3*Math.cos(pi*z)-x*.46,z)
  }
  shingle.computeVertexNormals()
  const homes=scene.children.filter(g=>g.isGroup&&g.children.some(m=>m.material?.color?.getHex()===0xeac896))
  const smoke=[],iron=0x483b46,oak=0x986047,dark=0x623c36,brass=0xe6ac57
  const glimmer=scene.getObjectByName('strike').children.find(m=>m.isSprite&&m.scale.x===5)?.material.map
  for(const [index,g] of homes.entries()){
    const roof=[[0xd76441,0xc34b37,0xaa403c,0xe5844a],[0x52829a,0x416681,0x375673,0x6a98ae],[0xcc5638,0xb94437,0xa04243,0xd57445]][index%3]
    for(const m of [...g.children]){
      if(!m.isMesh)continue
      const c=m.material.color.getHex()
      if(c===0xeac896)m.material=mat(0xffdfa8,'lime')
      if(c===0x613e40||c===0x845034)m.material=mat(c===0x845034?oak:dark,m.scale.x>m.scale.y?'rail':'wood')
      if(m.scale.x===.34&&m.scale.z===.396){
        const s=Math.sign(m.position.x)
        m.geometry=shingle;m.material=mat(roof[Math.floor(rnd()*4)],'tile')
        m.scale.set(.392,.104,.398)
        m.position.y+=.024+rnd()*.019
        if(s<0)m.rotateY(pi)
      }
      if(m.scale.x===.42&&m.position.y===3.54)m.material=mat(0x5d4443,'lime')
    }
    for(let j=0;j<11;j++){
      put(g,0,3.894,-1.77+j*.354,.28,.23,.347,roof[j%3],'lime',round).rotation.x=pi/2
    }
    for(let j=0;j<6;j++){
      for(let b=0;b<2;b++){
        const brick=put(g,-.92,3.227+j*.173,-.57,.234,.164,.519,[0xbe7560,0xa35548,0xd69068][(b+j)%3],'lime')
        if(j%2){brick.rotation.y=pi/2;brick.position.z+=(b-.5)*.269;brick.scale.set(.26,.164,.473)}
        else brick.position.x+=(b-.5)*.242
      }
    }
    put(g,-.92,4.35,-.57,.37,.05,.394,0x342833)
    for(let j=0;j<7;j++){
      const m=new T.Sprite(new T.SpriteMaterial({map:glimmer,color:0xffe0d0,transparent:true,depthWrite:false}))
      g.add(m);smoke.push([m,j/7+rnd()*.05,index])
    }
    // Timber frame and a lit round attic window.
    for(const s of [-1,1]){
      put(g,s*.448,.95,1.553,.102,1.9,.13,dark,'wood')
      put(g,s*.61,2.485,1.523,.087,.57,.1,oak,'wood')
      put(g,s*1.76,1.02,-1.42,.13,2.04,.15,dark,'wood')
      put(g,s*1.757,1.87,0,.105,.14,3.22,dark,'rail')
      for(let j=0;j<7;j++)put(g,1.755*s,.18,-1.29+.425*j,.17,.35,.403,j%2?0x96898a:0xc3a18c,'lime')
      for(let j=0;j<3;j++)put(g,s*(.65+j*.448),.18,1.521,.422,.346,.17,j%2?0xb18b7d:0x8c7780,'lime')
      for(const z of [-.69,.69]){
        put(g,s*1.765,1.14,z,.064,.76,.62,'#ffc066')
        for(const a of [-1,0,1]){
          put(g,s*1.814,1.14,z+a*.32,.085,.87,.055,dark,'wood')
          put(g,s*1.814,1.14+a*.39,z,.085,.059,.69,dark,'wood')
        }
      }
      for(let j=0;j<8;j++){
        const x=1.08*s+(rnd()-.5)*.76
        put(g,x,.823,1.66,.17,.17,.15,0x538553,null,stone)
        put(g,x,.87+rnd()*.083,1.69,.078,.09,.079,j%2?'#f48461':'#ffdb83',null,stone)
      }
    }
    put(g,0,2.704,1.527,.695,.104,.695,dark,'wood',round).rotation.x=pi/2
    put(g,0,2.704,1.59,.523,.04,.523,'#ffcc68',null,round).rotation.x=pi/2
    for(const w of [.043,.56])put(g,0,2.704,1.625,w,w===.56?.043:.56,.043,dark)
    put(g,0,1.59,1.566,1.09,.16,.18,oak,'rail')
    for(const y of [.54,1.29])put(g,-.242,y,1.582,.291,.063,.032,iron)
    for(const x of [-.2,0,.2])put(g,x,.93,1.567,.013,1.096,.008,dark)
    batch(g)
  }

  const bridge=new T.Group();scene.add(bridge)
  const parts=[]
  for(const m of scene.children){
    if(!m.isMesh)continue
    const {y,z}=m.position
    if(y===.292&&z===1&&m.scale.z===2.03){
      m.material=mat([0xd29865,0xc28156,0xebaf76][Math.floor(rnd()*3)],'wood')
      m.scale.z+=.07*rnd();m.position.y+=rnd()*.013;parts.push(m)
    }
    if((z===0||z===2)&&(y===.47||y===.81)){
      m.material=mat(oak,y===.47?'wood':'rail');parts.push(m)
    }
  }
  for(const z of [0,2]){
    const out=z?1:-1
    put(bridge,0,.121,z+.022*out,6.61,.218,.136,dark,'rail')
    for(let j=0;j<26;j++)put(bridge,(j-12.5)*.25,.344,z+.135*(-out),.043,.022,.043,iron,null,round)
    for(let x=-3;x<=3;x++){
      for(const y of [.412,.746,.894])put(bridge,x,y,z,.176,.06,.176,iron)
      put(bridge,x,.936,z,.136,.047,.136,brass)
      if(Math.abs(x)===2){
        for(const a of [-1,1])for(const b of [-1,1])
          put(bridge,x+a*.11,1.126,z+b*.11,.034,.421,.034,iron)
        put(bridge,x,1.318,z,.334,.046,.334,brass)
        put(bridge,x,1.58,z,.091,.133,.091,'#ffe397',null,stone)
      }
      if(x===3)continue
      const rope=u=>[x+u,.738-.195*Math.sin(pi*u),z+.058*out]
      for(let j=0;j<8;j++)link(bridge,rope(j/8),rope((j+1)/8),.039,0xffc980,'wood')
    }
  }
  batch(bridge);batch(scene,parts)
  return t=>{
    for(const [m,phase,i] of smoke){
      const u=(phase+t/4)%1
      m.position.set(-.92+u*(.68+.19*Math.sin(tau*u+i)),4.345+u*1.64,-.57-.27*u)
      m.scale.setScalar(.465+u*1.27)
      m.material.opacity=.23*Math.sin(pi*u)**.82
    }
  }
}
