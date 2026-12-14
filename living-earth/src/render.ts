import * as T from 'three'
import {View} from './camera'
import {landscape} from './landscape'
import {vegetation} from './vegetation'
import {architecture} from './architecture'
import {population} from './animation'
import {clamp,height,dist} from './terrain'
import type {World} from './simulation'
export function render(w:World,tap:(x:number,y:number)=>void){
 const canvas=document.querySelector('canvas')!,renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),view=new View(canvas,tap),cam=view.camera
 const land=landscape(scene,w),veg=vegetation(scene,w),people=population(scene)
 const sky=new T.Color('#c8d9dd'),fog=new T.FogExp2(sky,.009)
 scene.background=sky;scene.fog=fog
 const hemi=new T.HemisphereLight(0xd7e8ff,0xf0c895,1.6),sun=new T.DirectionalLight(0xffe2ae,2.6)
 scene.add(hemi,sun,sun.target)
 renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,far:220});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.045;sun.shadow.bias=-.00029
 let quality=2
 function resize(q=quality){
 quality=q;renderer.setPixelRatio(Math.min(devicePixelRatio,[.8,1,1.5,2][q]));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 renderer.shadowMap.enabled=q!==0;sun.shadow.mapSize.setScalar([512,1024,2048,4096][q]);sun.shadow.map?.dispose();sun.shadow.map=null}
 window.onresize=()=>resize();resize(innerWidth<700?1:2)
 const builds:T.Group[]=[],ray=new T.Raycaster()
 const marker=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:0xffd486,depthTest:false,transparent:true}))
 marker.rotation.x=-Math.PI/2;marker.renderOrder=3;marker.visible=false;scene.add(marker)
 function pick(x:number,y:number){
 ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam)
 const pt=ray.intersectObject(land.land)[0]?.point
 const person=w.people.map(p=>{let v=new T.Vector3(p.x,height(p.x,p.z,w.seed)+1,p.z).project(cam);return {p,d:v.z>1?Infinity:Math.hypot((1+v.x)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)}}).sort((a,b)=>a.d-b.d)[0]
 const site=ray.intersectObjects(builds)[0]?.object.parent?.userData.site
 return {pt,person:person?.d<Math.max(14,innerHeight*.81/view.range)?person.p:null,site}}
 let last=-5,lastYaw=10,lastTarget=new T.Vector3(),lastQ=-1
 const rainGeo=new T.BufferGeometry(),rainPos=new Float32Array(4500)
 for(let i=0;i<4500;i++)rainPos[i]=(Math.random()-.5)*50
 rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3))
 let rain=new T.Points(rainGeo,new T.PointsMaterial({color:0xc6e1fa,size:.049,opacity:.55,transparent:true}));scene.add(rain)
 function draw(dt:number){
 view.update(dt,w.seed)
 const light=clamp(.14+1.28*Math.sin((w.hour-6)*Math.PI/12)),wet=w.weather==='Rain'
 sky.set(light<.25?'#63728d':wet?'#adbfca':'#d6e4eb');fog.color.copy(sky);fog.density=(w.weather==='Mist'?.022:.008)/(1+view.range/170)
 hemi.intensity=.48+light*1.12;sun.intensity=(wet?1:2.82)*light
 sun.position.copy(view.target).add(new T.Vector3(-50,38+32*light,-32));sun.target.position.copy(view.target)
 rain.visible=wet;if(wet){rain.position.copy(view.target);rain.position.y+=12-w.time*10%14}
 w.sites.forEach((b,i)=>{
 const key=Math.floor(b.progress*10)+Math.floor(b.crop*5)*100
 if(builds[i]?.userData.key===key)return
 if(builds[i]){scene.remove(builds[i]);builds[i].traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})}
 const o=architecture(b);o.position.set(b.x,height(b.x,b.z,w.seed),b.z);o.userData={key,site:b};builds[i]=o;scene.add(o)})
 if(w.time-last>2||Math.abs(view.yaw-lastYaw)>.08||view.target.distanceTo(lastTarget)>14||quality!==lastQ){
 if(w.time-last>2){land.repaint();last=w.time}
 veg.refresh(view.target,view.yaw,view.range,quality);lastYaw=view.yaw;lastTarget.copy(view.target);lastQ=quality}
 veg.wind.value=w.time;land.update(w.time);people(w,cam.position)
 renderer.render(scene,cam)}
 return {draw,view,renderer,resize,pick,marker}
}
