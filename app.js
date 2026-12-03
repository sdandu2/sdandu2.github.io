'use strict';
const chapters = [
  [
    "UIC",
    "University of Illinois Chicago",
    "B.S. in Data Science",
    "My curiosity about data began at UIC, where one of my earliest projects involved analyzing the COVID-19 pandemic. I became fascinated by how programming could help me uncover patterns and answer questions that weren't immediately obvious from the data.",
    210,
    610
  ],
  [
    "Ensar Solutions",
    "Ensar Solutions",
    "Data Science Intern",
    "My first industry experience gave me the opportunity to work with datasets containing over 200,000 records and explore medical-image classification. I also began studying reinforcement learning, which sparked my interest in understanding why models behave the way they do.",
    380,
    475
  ],
  [
    "Komatsu",
    "Komatsu North America",
    "Data Engineer Co-Op",
    "At Komatsu, I helped automate a KPI-reporting workflow across five data sources, reducing reporting time by 45%. Seeing other people benefit from something I helped build played an important role in developing my interest in software engineering.",
    850,
    615
  ],
  [
    "UMD",
    "University of Maryland",
    "M.S. in Machine Learning",
    "I pursued graduate school because I wanted to understand the mathematics behind the models I had been working with. Studying machine learning in greater depth has also led me toward quantum computing and developing more rigorous approaches to experimentation.",
    945,
    385
  ],
  [
    "TeckPulse",
    "TeckPulse",
    "Machine Learning Intern",
    "Improving data-loading and parallel-training workflows helped reduce the time required for a training epoch from approximately 30 minutes to 10. I discovered that I enjoyed optimizing the software behind machine learning as much as working with the models themselves.",
    682,
    330
  ],
  [
    "Projects",
    "Independent Projects",
    "Software Engineering & Research",
    "Whenever I encounter something I don't fully understand, I find myself wanting to build it. That curiosity has taken me from implementing a C++ trading exchange to investigating quantum circuit optimization. Some of my most interesting findings have come from experiments that challenged my initial assumptions.",
    255,
    260
  ],
  [
    "Robotics",
    "Robotics",
    "Autonomous Systems",
    "My growing interest in robotics led me to explore how autonomous systems navigate under uncertainty. Through simulation, I've been investigating how robots can learn from demonstrations and respond when their sensor measurements become unreliable.",
    640,
    120
  ]
];
const $=id=>document.getElementById(id);let current=0,focused=false;
const markerButtons=[],chapterButtons=[],mobileButtons=[];
chapters.forEach(([name,place,title,body,x,y],i)=>{
 const m=document.createElement('button');m.type='button';m.className='marker'+(x>800?' reverse':'');m.style.left=`${x/1100*100}%`;m.style.top=`${y/730*100}%`;m.setAttribute('aria-label',`Chapter ${i+1}: ${name}`);const pin=document.createElement('span');pin.className='pin';const num=document.createElement('span');num.textContent=String(i+1).padStart(2,'0');pin.append(num);const label=document.createElement('span');label.className='label';label.textContent=name;m.append(pin,label);m.addEventListener('click',()=>select(i));m.addEventListener('focus',()=>{if(focused&&i!==current){focused=false;camera();}});$('markers').append(m);markerButtons.push(m);
 const c=document.createElement('button');c.type='button';c.textContent=`${String(i+1).padStart(2,'0')}  ${name}`;c.addEventListener('click',()=>navigate(i));$('chapter-list').append(c);chapterButtons.push(c);
 const mobile=c.cloneNode(true);mobile.addEventListener('click',()=>navigate(i));$('mobile-stops').append(mobile);mobileButtons.push(mobile);
});
function camera(){const v=$('viewport').getBoundingClientRect();const [, , , ,x,y]=chapters[current];const s=focused?1.65:1;const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));const tx=clamp(v.width/2-x/1100*v.width*s,v.width*(1-s),0);const ty=clamp(v.height/2-y/730*v.height*s,v.height*(1-s),0);markerButtons.forEach(b=>b.style.setProperty('--label-scale',String(1/s)));$('world').style.transform=`translate(${tx}px,${ty}px) scale(${s})`;$('focus').setAttribute('aria-pressed',String(focused));$('focus').textContent=focused?'Focused view':'Focus on stop';}
function select(i){current=Math.max(0,Math.min(chapters.length-1,i));const [name,place,title,body]=chapters[current];$('selected-stop').textContent=`${String(current+1).padStart(2,'0')} · ${name}`;$('counter').textContent=`${String(current+1).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')}`;$('place').textContent=title;$('chapter-title').textContent=place;$('body').textContent=body;const notes={0:'Landmark: University Hall · Chicago, Illinois',3:'Landmark: Brendan Iribe Center · College Park, Maryland',5:'Landmark inspired by E.A. Fernandez IDEA Factory · College Park, Maryland',6:'Landmark inspired by Jeong H. Kim Engineering Building · home of UMD’s Advanced Robotics Development Laboratory'};$('landmark-note').textContent=notes[current]||'';$('landmark-note').hidden=!notes[current];markerButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)));chapterButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)));mobileButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)));$('prev').disabled=false;$('next').disabled=false;$('prev').title=current===0?'Previous chapter: Robotics':'Previous chapter';$('next').title=current===chapters.length-1?'Next chapter: UIC':'Next chapter';camera();}
function navigate(i){i=((i%chapters.length)+chapters.length)%chapters.length;if(window.atlasTour&&!$('expedition').hidden)window.atlasTour.navigate(i);else select(i)}
$('prev').addEventListener('click',()=>navigate(current-1));$('next').addEventListener('click',()=>navigate(current+1));$('focus').addEventListener('click',()=>{focused=!focused;camera();});$('overview').addEventListener('click',()=>{focused=false;camera();});$('journey').addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const target=current+(e.key==='ArrowRight'?1:-1);navigate(target);}if(e.key==='Escape'){focused=false;camera();}});window.addEventListener('resize',camera);select(0);
