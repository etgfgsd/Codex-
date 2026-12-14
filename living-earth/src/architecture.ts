import * as T from 'three'
import {box,post,mat,part,batch} from './assets'
import type {Site} from './construction'
const timber=mat('#765035'),dark=mat('#392619'),wood=()=>mat('#c29a70','oak_wood_planks'),stone=()=>mat('#ffffff','plastered_stone_wall')
export function architecture(b:Site){
 let root=new T.Group(),type=b.type,tent=type==='Tent',stall=type==='Market',well=type==='Well',h=tent?.22:stall||well?1.95:['Tavern','House','Church','Mill'].includes(type)?4.4:2.55
 function beam(x:number,y:number,z:number,w:number,l:number,d:number,m=timber){return part(root,box,m,x,y,z,w,l,d)}
 function pole(x:number,y:number,z:number,len:number,r=.07,m=timber){return part(root,post,m,x,y,z,r,len,r)}
 function barrel(x:number,z:number){
 pole(x,.37,z,.8,.31,wood());for(let y of [.1,.62])pole(x,y,z,.055,.32,dark)}
 function fence(x:number,z:number,angle:number){
 for(let i=-2;i<=2;i++)pole(x+i*1.32*Math.cos(angle),.35,z+i*1.32*Math.sin(angle),1.24)
 for(let y of [.38,.78])beam(x,y,z,5.6,.09,.1).rotation.y=-angle}
 const done=b.progress>=1
 if(type==='Road'){beam(0,0,0,6,.12,1.2,stone());return batch(root)}
 if(type==='Farm'){
 beam(0,.045,0,5.7,.12,4.9,mat('#573519'))
 for(let i=0;i<Math.ceil(b.progress*3);i++)fence([0,-2.8,2.8][i],i?0:-2.5,i?Math.PI/2:0)
 if(done)for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++){
 let y=.15+.76*b.crop
 pole(i*.31,y/2,j*.32,y,.065,b.crop>.7?mat('#dbab4c'):mat('#92a03d')).rotation.z=.13*Math.sin(i+j)}
 return batch(root)}
 if(well){pole(0,.4,0,.98,.98,stone());pole(0,.9,0,.03,.72,dark)}
 else beam(0,.03,0,5.2,.44,4.4,tent?wood():stone())
 if(!done)for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)pole(i,.35+j*1.3,2.4,1.32,.06).visible=j<=b.progress*4
 if(b.progress>.08){
 for(let x of [-1,1])for(let z of [-1,1])beam(x*(well?1:2.45),h/2,z*(well?.4:2.05),.16,h,.16,dark)
 if(stall){beam(0,.66,1.88,4.9,1.2,.72,wood());for(let i=0;i<10;i++)pole(i*.43-2,1.35,1.8,.22,.18,mat(i%2?'#b33b20':'#c68c20'))}
 if(!tent&&!well&&!stall&&b.progress>.3){
 const plaster=mat(type==='House'?'#efe0c4':'#dbc9aa')
 beam(0,h/2+.08,0,4.91,h-.15,4.09,plaster)
 for(let s of [-1,1]){
 for(let x of [-2.4,-1.25,0,1.25,2.4])beam(x,h/2,s*2.08,.13,h,.14,dark)
 for(let y of [.38,2.23,h]){beam(0,y,s*2.11,5.1,.16,.15,dark);beam(2.5*s,y,0,.15,.16,4.26,dark)}
 for(let z of [-1.35,1.35])beam(2.49*s,1.31,z,.11,2.19,.16,dark).rotation.x=Math.sign(z)*.58
 for(let y=1.45;y<h;y+=2){
 beam(2.49*s,y,0,.08,.99,.74,dark)
 for(let x of [-1.8,1.8]){
 beam(x,y,2.14,.71,.95,.1,mat('#291e16'));beam(x,y,2.23,.065,.95,.07);beam(x,y,2.23,.78,.08,.07);beam(x,y-.49,2.21,.88,.09,.25)}
 }}
 beam(0,1.15,2.18,1.17,2.16,.19,dark);beam(0,1.13,2.3,.92,1.96,.08,wood());beam(.32,1.16,2.36,.08,.09,.09,dark)
 beam(1.54,h+1.05,-.78,.71,3.32,.63,stone());beam(1.54,h+2.75,-.78,.83,.18,.78,dark)
 }}
 if(b.progress>.67){
 const half=well?1.38:2.89,rise=well?.85:stall?1.15:tent?2.73:2.42,depth=well?1.9:5.16,slant=Math.hypot(half,rise)
 const roof=tent?mat(b.x<0?'#ecdfc4':'#d7be96'):stall?mat('#9f4033'):mat('#efe0c5',h>3?'grey_roof_tiles':'reed_roof_04')
 for(let s of [-1,1]){
 const a=-s*Math.atan2(rise,half)
 beam(s*half/2,h+rise/2,0,slant+.15,.13,depth,roof).rotation.z=a
 for(let z of [-1,1])beam(s*half/2,h+rise/2,z*depth/2,slant+.29,.14,.15,dark).rotation.z=a
 if(tent)for(let z=-2;z<=2;z+=2)beam(s*half/2,h+rise/2+.08,z,slant+.2,.035,.065,timber).rotation.z=a
 }
 beam(0,h+rise,0,.18,.17,depth+.54,timber)
 if(!stall&&!well)for(let i=0;i<18;i++)beam(0,h+rise*(i+.5)/18,0,(tent?5.5:4.9)*(1-i/18),rise/18+.01,4.11,tent?roof:wood())
 if(tent){beam(0,1.06,2.07,1.02,1.85,.05,mat('#31241b'));for(let s of [-1,1])beam(.52*s,1.06,2.13,.36,2.23,.08,roof).rotation.z=s*.31}
 if(type==='Church'){beam(-1.5,4,-1,2,8,2,stone());part(root,new T.ConeGeometry(1.85,4,4),dark,-1.5,10,-1).rotation.y=.785}
 }
 if(done&&!well){
 barrel(2.1,2.62);barrel(1.45,2.66)
 if(!tent)fence(0,-2.86,0)
 if(type==='Camp'||type==='Tavern'||tent&&b.x===-8){
 pole(-2.6,2.53,2.55,5.3)
 beam(-2.06,4.5,2.55,1.12,1.43,.05,mat('#922c22'));beam(-2.06,4.55,2.59,.41,.41,.025,mat('#efc570')).rotation.z=.785;beam(-2.06,5.22,2.55,1.3,.07,.09)}
 for(let i=0;i<5;i++)pole(-2+i%3*.31,.33+Math.floor(i/3)*.3,2.56,1.28,.155,wood()).rotation.z=1.57}
 return batch(root)
}
