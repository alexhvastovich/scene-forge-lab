// A four-second repeating current in world space. Use the contact uniform from revision.js.
export function water(scene){
 const mat=scene.children.find(m=>m.material?.uniforms?.contactXZ).material
 const flow=`
   float bank = smoothstep(1.35,2.48,abs(uv.x));
   float drift = uv.y * 1.570796 - w + 2.3*uv.x;
   vec2 current = vec2(uv.x + .045*sin(3.*drift+uv.x),sin(drift)+noise(uv*.67));
   float a = noise(current*vec2(12.,2.)+vec2(.2*cos(drift),.3*cos(drift)));
   float froth = smoothstep(.74,.92,a) * (.05+.7*bank);
   float streak = sin(uv.x*12.+3.*sin(drift)+1.3*sin(2.*drift+uv.x*6.));
   float edge = 2.36-abs(uv.x) + .085*streak+.06*(f-.5);
   col*=vec3(.45,.88,.93);
   col+=vec3(.013,.119,.117)*bank;
   col+=vec3(.35,.72,.76)*(froth+.5*exp(-abs(edge)*19.)*(.2+.8*n));
   for(int k=0;k<3;k++){
     float i=float(k);
     vec2 q=vec2(uv.x*2.8+11.7*i,(uv.y-t+1.3*i)*.5+hash(vec2(floor(uv.x*2.8+11.7*i),i)));
     vec2 id=floor(q);
     id.y=mod(id.y,2.);
     float h=hash(id);
     vec2 v=fract(q)-vec2(.2+.6*h+.08*sin(w+h*19.),.5);
     v.x+=.035*sin(v.y*19.+h*12.);
     float fleck=length(v*vec2(1.,.6+h));
     col+=vec3(.38,.68,.78)*(1.-smoothstep(.01,.048,fleck))*smoothstep(.6,.94,h)*(.5+.5*f);
   }
   float lamp=exp(-3.7*abs(abs(x)-2.)-abs(uv.y-2.35)*1.36);
   col+=vec3(.94,.35,.065)*lamp*smoothstep(.23,.89,n);
   col*=.4+.6*smoothstep(.7,1.36,abs(uv.y-1.));
 `
 mat.fragmentShader=mat.fragmentShader.replace('float d=length',flow+'float d=length')
 mat.needsUpdate=true
}
