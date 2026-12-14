import * as T from 'three'
import {head,box,ball,post,part,mat} from './assets'
import {height,dist} from './terrain'
import type {Person} from './citizens'
import type {World} from './simulation'
import {sum} from './economy'
const tunic=new T.CylinderGeometry(.17,.237,.62,16),skirt=new T.CylinderGeometry(.17,.32,.83,16)
const leather=mat('#482c1b')
function bone(root:T.Object3D,x:number,y:number,z:number){
 const b=new T.Bone();b.position.set(x,y,z);root.add(b);return b}
function rig(p:Person){
 const n=p.id,root=new T.Group(),hip=bone(root,0,.92,0),spine=bone(hip,0,0,0),neck=bone(spine,0,.705,.005)
 const skin=mat(['#ce936b','#eab792','#b87a55'][n%3]),hair=mat(['#452b1a','#794326','#342719','#ad7747'][n%4]),cloth=mat(['#834335','#617264','#bd8a42','#906344','#405061','#824a41'][n%6]),linen=mat('#e6d6b9')
 const face=bone(neck,0,0,0);face.name='close'
 part(face,head,skin,0,0,0,1+n%3*.05,1,1)
 part(neck,ball,hair,0,.058,-.022,.107,.101,.111)
 part(neck,post,skin,0,-.13,0,.056,.135,.056)
 for(let s of [-1,1]){
 part(face,ball,mat('#332219'),s*.034,.008,.089,.011,.005,.006)
 part(face,ball,hair,s*.033,.024,.088,.022,.005,.006)
 part(face,ball,hair,s*.079,.009,-.042,.035,.092,.065)}
 if(n%4===0)part(face,ball,hair,0,-.08,.058,.079,.084,.053)
 if(n%3!==1){
 part(neck,ball,n%2?linen:cloth,0,.087,-.01,.123,.091,.131)
 part(neck,post,n%2?linen:leather,0,.066,0,n%2?.121:.194,.023,n%2?.121:.194)}
 part(spine,tunic,cloth,0,.176,0,1,1,.72)
 part(spine,ball,n%3?cloth:linen,0,.397,0,.229,.179,.149)
 part(spine,post,leather,0,.155,0,.216,.074,.16)
 part(spine,box,mat('#bb9353'),0,.154,.16,.067,.052,.02)
 if(n%2){part(hip,skirt,cloth,0,-.274,0,1,1,.86);part(hip,box,linen,0,-.175,.195,.32,.63,.025).rotation.x=-.18}
 const cloak=part(spine,ball,mat('#59453b'),0,.24,-.154,.252,.46,.096)
 const limbs=[-1,1].map(s=>{
 const thigh=bone(hip,s*.109,0,0),shin=bone(thigh,0,-.433,0),arm=bone(spine,s*.21,.443,0),elbow=bone(arm,0,-.29,0)
 part(thigh,ball,mat('#574534'),0,-.197,0,.105,.29,.11)
 part(shin,post,leather,0,-.193,0,.078,.409,.082)
 part(shin,ball,leather,0,-.418,.051,.085,.071,.154)
 part(arm,ball,linen,0,-.124,0,.087,.214,.094)
 part(elbow,post,cloth,0,-.103,0,.06,.24,.064)
 part(elbow,ball,skin,0,-.26,0,.051,.093,.055)
 return {s,thigh,shin,arm,elbow}
 })
 const tool=bone(limbs[1].elbow,0,-.26,0)
 part(tool,post,leather,0,0,.18,.023,.72,.023).rotation.x=1.57;part(tool,box,mat('#525154'),0,0,.48,.09,.2,.13)
 const log=part(spine,post,leather,0,.23,.31,.115,1.34,.115);log.rotation.z=1.57
 const bag=part(spine,ball,mat('#ae9265'),0,.22,.31,.255,.25,.21)
 let gait=0,action=0
 return (t:number,w:World,d:number)=>{
 const move=p.path.length>0,sleep=!move&&p.task==='Sleeping',carry=sum(p.bag)>0&&move,work=!move&&['Building','Chopping','Splitting','Quarrying','Harvesting','Forging','Sawing','Gathering'].includes(p.task)
 gait+=((move?1:0)-gait)*.48;action+=((work?1:0)-action)*.36
 const phase=p.walk*4.62,a=Math.sin(phase)*gait,swing=Math.sin(t*5+n)
 root.position.set(p.x,height(p.x,p.z,w.seed),p.z);root.rotation.y=p.angle;root.scale.setScalar((.95+n%5*.026)*Math.min(1,.47+p.age*.04))
 hip.position.y=sleep?.19:.915+.039*Math.abs(a);hip.rotation.x=sleep?1.57:0
 spine.rotation.x=.025+.02*Math.sin(t*2+n)+action*(.31+.27*swing)
 neck.rotation.y=.18*Math.sin(t*1.8+n)*(1-gait)
 face.visible=d<20;cloak.visible=w.season===3;tool.visible=work;log.visible=carry&&!!p.bag.timber;bag.visible=carry&&!log.visible
 for(let {s,thigh,shin,arm,elbow} of limbs){
 thigh.rotation.x=-s*a*.48;shin.rotation.x=-Math.max(0,s*Math.cos(phase))*.61*gait
 arm.rotation.z=s*.145;arm.rotation.x=carry?.81:s*a*.38+.06+action*(1.31-.8*swing)+(p.task==='Eating'?.9:0)+(p.task==='Talking'?.24*swing:0)
 elbow.rotation.x=carry?.81:p.task==='Eating'?1.7:.24+action*.66
 }
 root.updateMatrixWorld();return root}
}
// One draw per geometry across all villagers. Bone transforms are evaluated on the CPU.
export function population(scene:T.Scene){
 const rigs=new Map<Person,ReturnType<typeof rig>>(),pools=new Map<T.BufferGeometry,T.InstancedMesh>()
 return (w:World,eye:T.Vector3)=>{
 for(let m of pools.values())m.count=0
 for(const p of w.people){
 let d=Math.hypot(dist(eye,p),eye.y-height(p.x,p.z,w.seed));if(d>155)continue
 if(!rigs.has(p))rigs.set(p,rig(p))
 rigs.get(p)!(w.time,w,d).traverseVisible(o=>{
 if(!(o instanceof T.Mesh))return
 const g=o.geometry
 if(!pools.has(g)){
 let m=new T.InstancedMesh(g,new T.MeshStandardMaterial(),g===head?220:5200);m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;pools.set(g,m);scene.add(m)}
 const m=pools.get(g)!
 m.setMatrixAt(m.count,o.matrixWorld);m.setColorAt(m.count++,o.material.color)
 })}
 for(let m of pools.values()){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }}
