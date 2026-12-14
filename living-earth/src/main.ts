import {World} from './simulation'
import {render} from './render'
import {load} from './assets'
await load()
let w=new World(),game=render(w,()=>{})
document.querySelector('#ui')!.innerHTML=''
let last=performance.now()
function frame(t:number){game.draw((t-last)/1000);last=t;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
