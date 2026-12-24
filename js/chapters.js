(()=>{
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const deck=$('#causes'),slides=all('#mission article'),nav=$('.chapter-nav'),root=document.documentElement;
 const wide=matchMedia('(min-width: 931px) and (min-height: 680px)');
 const sections=all('main > section, #hero'),rail=$('.premium-progress');
 const colors=['#147d99','#076985','#b47b31','#bb5525','#a83e64','#ac4a16','#155a83','#157c72','#25768e','#654329','#ce4166','#187096','#995233','#cb2752'];
 const themes=['#ffedda','#f8ebd1','#dceee1','#dcf6f6','#ffe7ee','#fff3bd'];
 const accent=['#a64115','#7a5018','#24634c','#006573','#af224f','#80520b'];
 const patterns=[
 'M0 53 Q20 48 21 24 Q23 7 36 11 Q46 17 35 26 Q19 37 38 47 T80 42',
 'M0 46 Q30 45 35 21 Q40 6 46 23 T80 41',
 'M0 51 Q18 17 40 37 T80 12',
 'M0 38 H20 L29 23 L37 57 L46 5 L53 38 H80',
 'M0 31 H15 C10 6 35 4 40 23 C48 2 73 10 63 32 L40 54 L17 32 H80',
 'M0 49 L49 11 L59 21 L10 57 L0 58 L0 49 M10 57 L7 45 M44 16 L54 25 M13 58 H80'];
 const ink=(path)=>'<svg aria-hidden="true" viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="'+path+'"/></svg>';
 const buttons=slides.map((a,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=a.querySelector('.cause-kicker').textContent;
  b.onclick=()=>scrollTo({top:scrollY+deck.getBoundingClientRect().top+(deck.offsetHeight-innerHeight)*(i+.14)/slides.length,behavior:'instant'});
  nav.append(b);
  a.style.setProperty('--hue',accent[i]);a.style.setProperty('--wash',themes[i]);
  a.querySelector('.cause-copy').insertAdjacentHTML('afterbegin','<div class="ink">'+ink(patterns[i])+'</div>');
  if(i===2)a.querySelector('.ink').innerHTML=Array.from({length:3},(_,k)=>'<i style="--k:'+k+'"></i>').join('');
  if(i<2)a.querySelector('.cause-media').insertAdjacentHTML('beforeend','<div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>');
  return b;
 });
 $('#joy-of-giving .split-media-wrap').insertAdjacentHTML('beforeend','<div class="parcel" aria-hidden="true"><i></i><b></b></div>');
 const line=document.createElement('div');line.className='story-line';line.setAttribute('aria-hidden','true');document.body.append(line);
 let pinned=false,current=-1,frame=0,paused=false,lastKey='';
 const limit=n=>Math.max(0,Math.min(1,n));
 function select(i){
  if(i===current)return;
  current=i;deck.style.setProperty('--wash',themes[i]);deck.style.setProperty('--hue',accent[i]);
  slides.forEach((a,k)=>{a.inert=pinned&&k!==i;a.classList.toggle('chosen',k===i);a.classList.toggle('passed',k<i);buttons[k].setAttribute('aria-pressed',String(k===i))});
 }
 function draw(){
  frame=0;
  const h=innerHeight,r=deck.getBoundingClientRect();
  if(pinned)select(Math.min(5,Math.floor(limit(-r.top/Math.max(1,r.height-h))*6)));
  else slides.forEach((a,i)=>{let q=a.getBoundingClientRect();if(q.top<h*.55&&q.bottom>=h*.55)select(i)});
  sections.forEach((s,i)=>{
   const box=s.getBoundingClientRect();
   if(box.top>h||box.bottom<0)return;
   const t=limit((h-box.top)/(h+box.height));
   s.style.setProperty('--turn',paused?1:limit((t-.05)*2.65).toFixed(3));
   if(box.top<=h*.5&&box.bottom>h*.5){
    const key=s.id+(s===deck?current:'');
    if(key!==lastKey){
     lastKey=key;const c=s===deck?accent[current]:colors[i%colors.length];
     rail.style.setProperty('--thread',c);
     line.style.color=c;
     line.innerHTML=ink(s===deck?patterns[current]:s.id==='help'?patterns[4]:s.id==='hero'?'M0 58 Q40 48 69 5 Q42 7 39 36 Q57 37 69 5 M26 45 Q8 37 12 20 Q29 27 26 45':s.id==='sulbha'?'M0 53 Q75 0 68 35 T12 22 T80 43':'M0 52 Q10 11 39 30 T80 15');
     line.hidden=paused;
    }
   }
  });
 }
 function update(){if(!frame)frame=requestAnimationFrame(draw)}
 function mode(){
  paused=root.classList.contains('motion-off');pinned=wide.matches&&!paused;current=-1;lastKey='';
  deck.classList.toggle('cinema',pinned);select(0);update()
 }
 mode();wide.addEventListener('change',mode);
 new MutationObserver(mode).observe(root,{attributes:true,attributeFilter:['class']});
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);addEventListener('load',update);
 const ob=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('onstage',e.isIntersecting)),{threshold:.13});
 all('.album,#mission article,.split,.press-track,.review-set,.videos-grid,.updates-grid,.impact-grid').forEach(e=>ob.observe(e));
 all('.partner-pill').forEach(p=>{p.onpointermove=e=>{if(paused)return;let r=p.getBoundingClientRect();p.style.translate=(e.clientX-r.x-r.width/2)*.13+'px '+(e.clientY-r.y-r.height/2)*.32+'px'};p.onpointerleave=()=>p.style.translate=''});
})();
(()=>{
 const pause=document.querySelector('#premiumMotionToggle'),phone=matchMedia('(max-width:760px)');
 const parent=pause.parentElement,anchor=pause.nextSibling;
 function place(){if(phone.matches)document.querySelector('.header-actions').prepend(pause);else parent.insertBefore(pause,anchor)}
 place();phone.addEventListener('change',place);
 const grid=document.querySelector('#videos .videos-grid'),items=Array.from(grid.children);
 let active=0;
 const bar=document.createElement('div');
 bar.className='film-nav';
 bar.innerHTML='<button type="button" aria-label="Previous video">←</button><output aria-live="polite"></output><button type="button" aria-label="Next video">→</button>';
 grid.after(bar);
 function move(n){
  active=(active+n+items.length)%items.length;
  items.forEach((el,i)=>{el.dataset.screen=['centre','right','left'][(i-active+items.length)%items.length]});
  bar.querySelector('output').textContent=(active+1)+' / '+items.length;
 }
 bar.firstElementChild.onclick=()=>move(-1);bar.lastElementChild.onclick=()=>move(1);move(0);
})();
