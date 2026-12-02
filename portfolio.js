 'use strict';
const tech=document.querySelector('.technology'), win=tech.querySelector('.tech-window'), pause=document.getElementById('tech-pause'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, hovered=false, focusWithin=false, direction=1, position=win.scrollLeft, last=0;
function setPause(value){paused=value;pause.textContent=reduced.matches?'Motion off':paused?'Play':'Pause';pause.disabled=reduced.matches;pause.setAttribute('aria-pressed',String(paused));position=win.scrollLeft;}
setPause(reduced.matches); reduced.addEventListener('change',e=>setPause(e.matches)); pause.addEventListener('click',()=>setPause(!paused));
win.addEventListener('pointerenter',()=>hovered=true); win.addEventListener('pointerleave',()=>hovered=false);
win.addEventListener('focusin',()=>focusWithin=true); win.addEventListener('focusout',()=>focusWithin=false);
for(const event of ['pointerdown','touchstart','wheel','keydown'])win.addEventListener(event,()=>setPause(true),{passive:true});
const category=document.getElementById('tech-category');
category.addEventListener('change',()=>{if(category.value==='')return;setPause(true);const group=tech.querySelectorAll('.tech-group')[Number(category.value)];if(group)win.scrollTo({left:win.scrollLeft+group.getBoundingClientRect().left-win.getBoundingClientRect().left,behavior:reduced.matches?'instant':'smooth'});});
let drag=null;const track=tech.querySelector('.tech-track');
track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;setPause(true);drag={id:e.pointerId,x:e.clientX,left:win.scrollLeft};track.setPointerCapture(e.pointerId);win.classList.add('is-dragging');e.preventDefault();});
track.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)win.scrollLeft=drag.left+drag.x-e.clientX;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])track.addEventListener(event,e=>{if(drag&&e.pointerId===drag.id){drag=null;win.classList.remove('is-dragging');}});
track.addEventListener('dragstart',e=>e.preventDefault());
function tick(now){const dt=last?Math.min(50,now-last):0;last=now;
  if(!paused&&!hovered&&!focusWithin&&!document.hidden){const max=Math.max(0,win.scrollWidth-win.clientWidth);position=Math.min(max,Math.max(0,position+direction*dt*.035));win.scrollLeft=position;if(position>=max)direction=-1;else if(position<=0)direction=1;}
  requestAnimationFrame(tick);
}requestAnimationFrame(tick);
tech.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>img.hidden=true);if(img.complete&&!img.naturalWidth)img.hidden=true;});
const buttons=[...document.querySelectorAll('[data-filter]')],works=[...document.querySelectorAll('.work-row')];buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));works.forEach(w=>w.hidden=b.dataset.filter!=='All'&&!w.dataset.tags.split('|').includes(b.dataset.filter));document.getElementById('filter-status').textContent=`${works.filter(w=>!w.hidden).length} projects`;}));

const start=document.getElementById('expedition-start');let loaded=false;function load(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);});}start.addEventListener('click',async()=>{if(loaded)return;if(reduced.matches){document.getElementById('expedition-status').textContent='Motion is reduced. Select any chapter on the illustrated map.';return}start.disabled=true;start.textContent='Loading journey…';try{await load('assets/world-data.js');await load('assets/architecture.js');await load('expedition.js');loaded=true;start.disabled=false;start.textContent='Explore in 3D';start.click();}catch(e){start.disabled=false;start.textContent='Retry 3D tour';document.getElementById('expedition-status').textContent='3D unavailable. Choose any stop on the map.';}});
// The secondary chapter selector is retained for keyboard and small-screen navigation.
