// Three travellers. Local +Z is forward, the camera looks down from +Z.
export function people(scene,T) {
  const mage=scene.children.find(o=>o.isGroup && o.position.x===-3.6);
  if (!mage) throw Error('Expected the mage at the west end of the bridge');
  mage.remove(...mage.children.filter(o=>o.isMesh));
  const motions=[], palette=new Map(), globe=new T.SphereGeometry(1,14,10);
  const gold=0xffbc40,ink=0x201427,cream=0xffe7be,white=0xfff4e1;
  function place(p,obj,x,y,z) {
    p.add(obj); obj.position.set(x,y,z); return obj;
  }
  const group=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z);
  function shape(p,geo,c,x,y,z){
    if(!palette.has(c))palette.set(c,new T.MeshStandardMaterial({
      color:c,roughness:.83,emissive:c,emissiveIntensity:c===ink?.04:.23
    }));
    const m=place(p,new T.Mesh(geo,palette.get(c)),x,y,z);
    m.castShadow=m.receiveShadow=true; return m;
  }
  function oval(p,c,x,y,z,a,b,d){
    const m=shape(p,globe,c,x,y,z);m.scale.set(a,b,d);return m;
  }
  function skirt(p,c,y,a,b,h,depth=.85){
    const m=shape(p,new T.CylinderGeometry(a,b,h,20),c,0,y,0);
    m.scale.z=depth;return m;
  }
  function stroke(p,c,a,b,r,s=r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const m=shape(p,new T.CylinderGeometry(s,r,v.length(),12),c,...a);
    m.position.addScaledVector(v,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    return m;
  }
  function human(root,name,suit,trim,skin,hair,role){
    root.name=name;
    const wizard=role===0,baker=role===1;
    const coat=wizard?0x312269:baker?0x8a2f26:0x144359;
    const shadow=place(root,new T.Mesh(globe,new T.MeshBasicMaterial({
      color:0x211420,transparent:true,opacity:.34,depthWrite:false
    })),0,.021,0);
    shadow.scale.set(.43,.01,.275);
    for(const side of [-1,1]){
      const boot=group(root,side*.155,0,side*.065);
      boot.rotation.y=side*.22;
      oval(boot,ink,0,.062,.053,.123,.056,.184);
      oval(boot,0x5e2f23,0,.115,.06,.119,.094,.178);
      stroke(boot,coat,[0,.25,0],[0,.68,-side*.065],.09,.138);
      stroke(boot,0x5e2f23,[0,.1,0],[0,.32,0],.107,.115);
      stroke(boot,0xab6231,[0,.29,0],[0,.343,0],.127);
    }
    const torso=group(root,0,.65,0);
    const bottom=wizard?-.47:baker?-.36:-.14;
    const width=wizard?.436:baker?.347:.29;
    skirt(torso,coat,bottom/2,.218,width,-bottom);
    skirt(torso,trim,bottom+.04,width-.006,width+.003,.048);
    if(baker) oval(torso,cream,0,-.15,.213,.197,.187,.061);
    skirt(torso,suit,.21,.273,.22,.43);
    oval(torso,suit,0,.399,0,.30,.125,.192);
    skirt(torso,0x58291e,.038,.242,.246,.112);
    oval(torso,gold,0,.047,.216,.075,.058,.025);
    oval(torso,coat,0,.047,.235,.041,.028,.01);
    if(wizard){
      oval(torso,0x45288e,0,.015,-.158,.432,.538,.19);
      for(const side of [-1,1])
        stroke(torso,gold,[side*.115,.39,.18],[side*.044,.095,.196],.014);
    }
    oval(torso,skin,0,.53,0,.132,.152,.13);
    oval(torso,trim,0,.467,.014,.296,.103,.24);
    oval(torso,trim,-.142,.368,.187,.074,.15,.053).rotation.z=-.43;
    oval(torso,gold,-.128,.437,.221,.049,.049,.031);
    const head=group(torso,0,.786,.044);
    oval(head,skin,0,0,0,.318,.342,.292);
    const eyes=[];
    for(const side of [-1,1]){
      oval(head,skin,side*.308,-.026,0,.069,.091,.061);
      if(baker)oval(head,gold,side*.324,-.111,.015,.032,.041,.026);
      oval(head,0xd86145,side*.182,-.084,.225,.067,.038,.019);
      const eye=group(head,side*.117,.013,.271);
      eyes.push(eye);
      oval(eye,ink,0,0,0,.039,.062,.02);
      oval(eye,white,-.009,.023,.018,.012,.014,.006);
      oval(head,wizard?white:hair,side*.127,.112,.258,.08,wizard?.034:.022,.023).rotation.z=-side*.2;
      oval(head,hair,side*.26,.119,.067,.077,.149,.111);
    }
    oval(head,skin,0,-.06,.296,.06,.056,.058);
    oval(head,hair,0,.13,-.085,.344,.298,.294);
    const mouth=oval(head,0x642221,0,-.153,.262,.071,.028,.014);
    for(const side of [-1,1])
      stroke(head,0x642221,[0,-.155,.262],[side*.081,-.129,.255],.016,.011);
    if(wizard){
      oval(head,hair,0,-.21,.116,.298,.214,.177);
      stroke(head,hair,[0,-.223,.122],[-.058,-.568,.241],.218,.016);
      for(const side of [-1,1])
        oval(head,white,side*.113,-.118,.291,.142,.061,.055).rotation.z=-side*.38;
      const hat=group(head,0,.227,-.015);
      hat.rotation.x=-.17;
      oval(hat,gold,0,0,0,.531,.036,.484);
      oval(hat,coat,0,.019,0,.547,.05,.5);
      stroke(hat,suit,[0,.024,0],[-.049,.356,0],.365,.207);
      stroke(hat,suit,[-.049,.34,0],[-.25,.585,-.041],.207,.103);
      stroke(hat,suit,[-.235,.564,-.04],[-.459,.531,-.035],.105,.009);
      oval(hat,gold,-.46,.504,-.035,.047,.053,.047);
      skirt(hat,trim,.108,.334,.361,.083,1);
      for(const side of [-1,1])oval(hat,gold,side*.178,.095,.297,.035,.036,.033);
      const gem=shape(hat,new T.OctahedronGeometry(.102),0x67faff,0,.139,.35);
      gem.scale.set(.75,1.15,.48);
      stroke(root,0x8b4e25,[.61,.01,0],[.61,1.807,0],.039,.052);
      for(const y of [.093,.86,1.17,1.74])stroke(root,gold,[.61,y,0],[.61,y+.057,0],.058);
      for(const side of [-1,1])stroke(root,gold,[.61,1.76,0],[.61+side*.16,1.975,0],.044,.009);
      const crystal=shape(root,new T.OctahedronGeometry(.165),0x81ffff,.61,2,0);
      crystal.material.emissiveIntensity=1.6;
      crystal.scale.y=1.39;
      motions.push(a=>{crystal.rotation.y=a;crystal.position.y=2+.026*Math.sin(2*a)});
    }else{
      for(let i=-2;i<=2;i++){
        oval(head,hair,i*.12,.248+.036*Math.sin(i),.166-.024*i*i,.121,.109,.117).rotation.z=.4;
      }
      if(baker){
        oval(head,trim,0,.355,-.125,.209,.096,.207);
        oval(head,hair,0,.455,-.142,.194,.165,.183);
      }else{
        oval(head,hair,.06,.31,.117,.225,.139,.165).rotation.z=.34;
        oval(head,hair,0,-.234,.122,.22,.103,.112);
      }
    }
    for(const side of [-1,1]){
      const arm=group(torso,.263*side,.386,0);
      const holding=wizard&&side===1;
      const active=wizard?side===-1:side===(baker?1:-1);
      stroke(arm,suit,[0,0,0],[0,-.263,0],.121,.096);
      oval(arm,suit,0,0,0,.122,.116,.118);
      const elbow=group(arm,0,-.249,0);
      oval(elbow,suit,0,0,0,.098,.1,.101);
      stroke(elbow,suit,[0,0,0],[0,-.196,0],.095,.106);
      stroke(elbow,trim,[0,-.163,0],[0,-.222,0],.112);
      oval(elbow,skin,0,-.277,0,.093,.111,.081);
      oval(elbow,skin,-side*.078,-.256,.037,.043,.062,.045);
      motions.push(a=>{
        const talk=.5+.5*Math.sin(a+(baker?0:Math.PI));
        if(holding){
          arm.rotation.z=.818;elbow.rotation.z=1.51;
        }else if(active){
          arm.rotation.z=side*(wizard?1.17+.15*Math.sin(a):.41+.23*talk);
          arm.rotation.x=wizard?-.44:-.44-.34*talk;
          elbow.rotation.x=wizard?-.72:-.98-.45*talk;
          elbow.rotation.z=side*(wizard?1.27+.23*Math.sin(2*a):.15);
        }else{
          arm.rotation.z=side*(.29+.045*Math.sin(a));
          arm.rotation.x=-.07;elbow.rotation.x=-.36;
        }
      });
    }
    const bodyMotion=a=>{
      const phase=a+role*2.07, talk=.5+.5*Math.sin(a+(baker?0:Math.PI));
      torso.position.y=.65+.014*Math.sin(phase);
      torso.rotation.z=.026*Math.sin(phase);
      head.rotation.x=-.435+.051*Math.sin(2*phase);
      head.rotation.y=.106*Math.sin(phase)+(wizard?-.16:baker?.15:-.15);
      head.rotation.z=.056*Math.cos(phase);
      for(const eye of eyes)eye.scale.y=1-.955*Math.pow(Math.max(0,Math.cos(phase+.91)),144);
      mouth.scale.y=.018+.039*talk*Math.pow(Math.sin(7*a),2);
    };
    motions.push(bodyMotion);
  }
  human(mage,'Orin',0x6338cf,0xff902e,0xffad77,0xede4d9,0);
  const baker=group(scene,5,.047,1.12),smith=group(scene,6.3,.047,1.48);
  baker.rotation.y=.82;smith.rotation.y=-.91;
  baker.scale.setScalar(.925);
  human(baker,'Nell',0xde4025,0xffbe33,0xd78955,0x492229,1);
  human(smith,'Bram',0x118797,0xe44525,0xffb372,0x652d1d,2);
  return t=>{
    const a=t*Math.PI/2;
    motions.forEach(move=>move(a));
  };
}
