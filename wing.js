'use strict';
(()=>{
 const hero=document.querySelector('.wing-intro'), art=document.querySelector('.wing-art'), canvas=document.querySelector('#wing-canvas');
 if(!hero||!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Independent feather silhouettes, drawn as Bézier paths in map coordinates.
 const feathers=[
'M76 481 C82 405 112 321 170 256 C233 187 279 88 293 16 C309 81 275 172 236 230 C191 296 132 359 76 481Z',
'M91 455 C126 354 182 280 253 216 C323 153 345 90 361 31 C370 108 336 179 283 229 C202 306 144 383 91 455Z',
'M110 439 C155 339 219 274 312 214 C376 173 421 124 460 71 C446 151 400 212 328 255 C235 308 171 375 110 439Z',
'M126 436 C180 355 246 304 343 258 C409 226 467 186 507 145 C479 218 427 264 355 293 C263 330 188 390 126 436Z',
'M136 447 C207 375 271 346 367 321 C427 305 478 276 510 247 C480 307 433 346 367 361 C273 382 204 416 136 447Z',
'M141 462 C215 410 284 390 364 382 C421 376 465 360 494 339 C460 393 411 418 350 419 C264 419 205 442 141 462Z',
'M139 477 C208 450 263 442 326 443 C367 443 408 437 439 423 C405 462 355 478 306 475 C240 470 188 478 139 477Z',
'M116 481 C162 472 219 481 268 492 C305 501 337 499 366 490 C330 523 284 521 239 511 C195 501 153 496 116 481Z',
'M68 492 C76 423 87 376 121 329 C149 292 180 269 220 248 C177 307 150 365 132 418 C120 454 96 482 68 492Z',
'M67 492 C90 469 117 451 151 435 C193 413 225 388 254 360 C230 410 198 449 156 476 C123 495 93 502 67 492Z',
'M82 490 C104 480 137 475 170 475 C203 475 230 481 252 495 C214 509 185 506 150 499 C123 495 104 493 82 490Z'
 ].map(d=>new Path2D(d));
 let points=[],w=0,h=0,dpr=1,raf=0,pointer=null,visible=true,scale=1;
 function draw(){ctx.clearRect(0,0,w,h);ctx.textAlign='center';ctx.textBaseline='middle';for(const p of points){ctx.font=`${p.size}px "DM Mono", ui-monospace, Consolas, monospace`;ctx.fillStyle=p.color;ctx.fillText(p.glyph,p.x+p.dx,p.y+p.dy);}}
 function rebuild(){
  cancelAnimationFrame(raf);raf=0;pointer=null;
  const r=art.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;
  dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(1,0,0,1,0,0);scale=Math.min(w,h)/530;
  const ox=(w-530*scale)/2,oy=(h-530*scale)/2;points=[];
  const grid=w<400?11.5:8.2;let seed=31;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let y=8;y<530;y+=grid){for(let x=8;x<530;x+=grid){
   const hit=feathers.findIndex(f=>ctx.isPointInPath(f,x,y));if(hit<0)continue;
   const grain=random();const cut=Math.sin(x*.18+y*.075+Math.sin(y*.06)*2);
   if(grain<.055 || (hit>1&&cut>.88&&grain<.54))continue;
   const glyph=grain<.16?'·':grain<.29?'／':grain<.42?':': '+';
   const color=grain<.19?'#8f302c':grain<.56?'#c33934':grain<.86?'#e34a40':'#f06855';
   points.push({x:ox+x*scale,y:oy+y*scale,dx:0,dy:0,glyph,size:grid*scale*(grain<.29?.95:1.12),color});
  }}
  ctx.setTransform(dpr,0,0,dpr,0,0);art.dataset.glyphs=String(points.length);draw();art.classList.add('ready');
 }
 function frame(){raf=0;if(!visible||reduced.matches){pointer=null;points.forEach(p=>{p.dx=0;p.dy=0});draw();return;}let moving=false;const radius=Math.max(65,Math.min(125,w*.2));for(const p of points){let dx=0,dy=0;if(pointer){const x=p.x-pointer.x,y=p.y-pointer.y,d=Math.hypot(x,y);if(d<radius){let f=(1-d/radius)**2*radius*.72;dx=(d>0?x/d:1)*f;dy=(d>0?y/d:0)*f;}}p.dx+=(dx-p.dx)*.19;p.dy+=(dy-p.dy)*.19;if(Math.abs(dx-p.dx)+Math.abs(dy-p.dy)>.15)moving=true;else{p.dx=dx;p.dy=dy;}}draw();if(moving)raf=requestAnimationFrame(frame);}
 function wake(){if(!raf&&visible&&!reduced.matches)raf=requestAnimationFrame(frame);}
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches)return;const r=art.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};wake();});hero.addEventListener('pointerleave',()=>{pointer=null;wake();});
 document.fonts?.ready.then(()=>{if(!pointer)draw();});reduced.addEventListener('change',rebuild);new ResizeObserver(rebuild).observe(art);new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0;pointer=null;points.forEach(p=>{p.dx=0;p.dy=0});draw();}},{threshold:0}).observe(hero);rebuild();
})();
