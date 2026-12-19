// One advanced prompt applied to the existing first pass.
export function improve(scene,T){
  const meshes=[]
  scene.traverse(m=>{if(m.isMesh && m.material.color)meshes.push([m,m.material.color.getHex()])})
  const bolt=scene.getObjectByName('strike')
  const river=meshes.find(([,c])=>c===0x387ed0)[0]
  const mage=meshes.find(([,c])=>c===0x643acf)[0].parent
  for(const m of scene.children){
    if(m.isHemisphereLight){m.color.set(0x9cb9ff);m.groundColor.set(0x512c69);m.intensity=1.13}
    if(m.isDirectionalLight){
      m.color.set(0xff9570);m.intensity=1.55;m.position.set(-8,6,-12)
      m.castShadow=true
      Object.assign(m.shadow.camera,{left:-15,right:15,top:15,bottom:-15})
      m.shadow.camera.updateProjectionMatrix()
      m.shadow.mapSize.set(1536,1536);m.shadow.normalBias=.032
    }
  }
  const sky=new T.DirectionalLight(0x618fff,.68)
  sky.position.set(5,6,5)
  scene.add(sky)
  const lamp=(parent,x,y,z,color,power,distance)=>{
    const m=new T.PointLight(color,power,distance)
    m.position.set(x,y,z);parent.add(m);return m
  }
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  ;['rgba(255,255,255,1)','rgba(255,255,255,.45)','rgba(255,255,255,.12)','rgba(255,255,255,0)'].forEach((s,i)=>g.addColorStop([0,.13,.44,1][i],s))
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const halo=new T.CanvasTexture(c)
  function glow(parent,pos,size,color,opacity){
    const m=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    m.position.copy(pos);m.scale.setScalar(size);parent.add(m);return m
  }
  for(const [m,color] of meshes){
    if(!m.material.isMeshLambertMaterial)continue
    m.castShadow=m.receiveShadow=true
    if(color===0xffce61){
      m.material.emissive.set(0xff9a35)
      const {x,y,z}=m.position
      lamp(m.parent,x,y,z+.47,0xff832d,4.8,3.5)
      glow(m.parent,new T.Vector3(x,y,z+.1),2.5,0xff862d,.62)
    }
    if(color===0x643acf)m.material.emissive.set(0x452398)
    if(color===0x549354)m.material.color.set(0x385b61)
    if(color===0x227052)m.material.color.set(0x1a5350)
    if(color===0xbe966a)m.material.color.set(0x976472)
  }
  lamp(mage,.66,2.05,.16,0x74eaff,2.7,3.5)
  glow(mage,new T.Vector3(.61,2,0),1.55,0x71ddff,.88)
  const flash=lamp(bolt,0,.84,-.34,0x7bcfff,0,11)
  const bloom=glow(bolt,new T.Vector3(0,-.08,0),5,0x76cfff,1)
  for(const m of [...bolt.children]){
    if(!m.isMesh)continue
    const vec=new T.Vector3(0,m.scale.y,0).applyQuaternion(m.quaternion)
    const count=Math.ceil(m.scale.y*6)
    for(let i=0;i<count;i++)glow(bolt,m.position.clone().addScaledVector(vec,(i+.5)/count-.5),1.15,0x559aff,.33)
  }
  const u={t:{value:0},age:{value:1}}
  river.castShadow=false
  river.material=new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`
      varying vec3 p;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        p=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform float t,age;
      float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.545);}
      float noise(vec2 a){
        vec2 i=floor(a),f=fract(a);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      void main(){
        vec2 uv=p.xz;
        float w=t*1.5707963;
        float n=noise(uv*vec2(2.5,18.)+vec2(cos(w),sin(w)));
        float f=noise(uv*vec2(1.5,9.)+vec2(sin(w),cos(w)));
        float x=uv.x+(n-.5)*.75+(f-.5)*.4;
        float rim=1.-smoothstep(0.,.65,2.5-abs(uv.x));
        vec3 col=mix(vec3(.008,.036,.115),vec3(.068,.206,.32),f*.73+.22*n);
        col*=1.-.45*rim;
        col+=vec3(.065,.14,.24)*smoothstep(.73,.91,n);
        float gold=exp(-pow(abs(x-2.22),2.)*3.-abs(uv.y+1.34)*.53)
                  +exp(-pow(abs(x+2.22),2.)*3.-abs(uv.y+.42)*.55);
        col+=gold*vec3(.93,.26,.038)*smoothstep(.39,.85,n);
        col*=.36+.64*smoothstep(.75,1.58,abs(uv.y-1.));
        float d=length(uv-vec2(0.,4.));
        float pulse=exp(-5.6*age);
        float line=exp(-abs(x)*4.-abs(uv.y-4.)*.4);
        col+=vec3(.33,1.12,2.25)*pulse*(exp(-d*d*.65)+line*(.33+n*2.5));
        float wave=abs(d-3.3*age+(n-.5)*.08);
        col+=vec3(.16,.53,.93)*(1.-smoothstep(0.,.12,wave))*exp(-1.95*age);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  return function(t){
    const a=(t+1)%4
    u.t.value=t;u.age.value=a
    flash.intensity=112*Math.exp(-6*a)
    bloom.material.opacity=Math.exp(-5*a)
  }
}