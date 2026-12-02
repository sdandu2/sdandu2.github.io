'use strict';
(() => {
  const button = document.querySelector('#copy-email');
  const status = document.querySelector('#copy-status');
  const email = document.querySelector('.contact-email').getAttribute('href').slice(7);
  button.addEventListener('click', async () => {
    button.textContent = '[ Copy Email ]';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(email);
      button.textContent = '[ Copied ]'; status.textContent = 'Email copied.';
    } catch {
      const selection = getSelection(), range = document.createRange();
      range.selectNodeContents(document.querySelector('.contact-email'));
      selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Email selected. Use your copy shortcut.';
    }
  });
  const host = document.querySelector('.closing-signature');
  const canvas = document.querySelector('#signature-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const alphabet = {
    S:['01111','10000','01110','00001','11110'], A:['01110','10001','11111','10001','10001'],
    M:['10001','11011','10101','10001','10001'], Y:['10001','01010','00100','00100','00100'],
    D:['11110','10001','10001','10001','11110'], N:['10001','11001','10101','10011','10001'],
    U:['10001','10001','10001','10001','01110']
  };
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=?';
  const name = 'SAMMY DANDU'; let points = [], width=0, height=0, size=0, frame=0, last=0, visible=true;
  const pointer={x:0,y:0,active:false};
  function draw(){ctx.clearRect(0,0,width,height);ctx.font=`600 ${size}px "DM Mono",Consolas,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';for(const p of points){ctx.fillStyle=p.color;ctx.fillText(p.char,p.x,p.y);}}
  function setup(){cancelAnimationFrame(frame);frame=0;last=0;const r=host.getBoundingClientRect();width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const cols=61,step=width*.89/cols;size=Math.max(4,step*.57);const rowStep=step*.88;let col=0,seed=31;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);points=[];
    for(const letter of name){if(letter===' '){col+=3;continue;}alphabet[letter].forEach((row,y)=>[...row].forEach((cell,x)=>{if(cell!=='1')return;for(const offset of [.25,.75]){const bx=width*.055+(col+x+offset)*step,by=height*.43+(y-2)*rowStep;points.push({bx,by,x:bx,y:by,vx:0,vy:0,char:chars[Math.floor(rng()*chars.length)],color:rng()<.16?'#d4b98b':'#e7dcca'});}}));col+=6;}
    host.classList.add('ready');draw();}
  function wake(){if(!frame&&visible&&!motion.matches){last=0;frame=requestAnimationFrame(tick);}}
  function tick(now){frame=0;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;let moving=false;const radius=Math.min(220,width*.145),force=radius*.55;
    for(const p of points){let tx=p.bx,ty=p.by;if(pointer.active){let dx=p.bx-pointer.x,dy=p.by-pointer.y,d=Math.hypot(dx,dy);if(d<radius){const k=(1-d/radius)**1.5*force;tx+=dx/Math.max(d,1)*k;ty+=dy/Math.max(d,1)*k;}}
      p.vx=(p.vx+(tx-p.x)*.095*dt)*Math.pow(.72,dt);p.vy=(p.vy+(ty-p.y)*.095*dt)*Math.pow(.72,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.abs(tx-p.x)+Math.abs(ty-p.y)+Math.abs(p.vx)+Math.abs(p.vy)>.2)moving=true;else{p.x=tx;p.y=ty;p.vx=p.vy=0;}}
    draw();if(moving)frame=requestAnimationFrame(tick);else last=0;
  }
  host.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||motion.matches)return;const r=host.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true;wake();});
  host.addEventListener('pointerleave',()=>{pointer.active=false;wake();});
  new ResizeObserver(setup).observe(host);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){cancelAnimationFrame(frame);frame=0;pointer.active=false;for(const p of points){p.x=p.bx;p.y=p.by;p.vx=p.vy=0;}}else draw();}).observe(host);
  document.fonts?.ready.then(()=>{if(!pointer.active)draw();});motion.addEventListener('change',()=>{pointer.active=false;setup();});setup();
})();
