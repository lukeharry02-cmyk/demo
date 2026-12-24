(() => {
 'use strict';
 const doc=document.documentElement;
 const home=document.body.classList.contains('home-page');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hover=matchMedia('(hover:hover) and (pointer:fine)');
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
 let paused=reduced.matches;
 try{paused=paused||sessionStorage.getItem('hfv-motion')==='off'}catch{}
 let btn=document.getElementById('premiumMotionToggle');
 if(!btn){btn=document.createElement('button');btn.type='button';btn.id='premiumMotionToggle';btn.className='premium-motion-toggle';document.body.append(btn)}
 let progress=document.querySelector('.premium-progress span');
 if(!progress){const line=document.createElement('div');line.className='premium-progress';line.setAttribute('aria-hidden','true');progress=document.createElement('span');line.append(progress);document.body.append(line)}
 const meter=progress.parentElement;
 meter.innerHTML='<div class="thread"><i></i></div><div class="reach top"><img alt="" src="/images/ui/footer-hand-left.webp"></div><div class="reach base"><img alt="" src="/images/ui/footer-hand-right.webp"></div><b>♥</b><small></small>';
 const percent=meter.querySelector('small');let end;
 function bindLayout(){
 end=document.querySelector('.footer-showcase');
 const nav=document.getElementById('primaryNav');
 if(nav&&!nav.dataset.connected){nav.dataset.connected="1";
  const first=nav.querySelector(':scope > a');
  if(first&&first.textContent.trim()==='About Us'&&nav.querySelector('.dropdown a[href="'+first.getAttribute('href')+'"]')){first.href='/';first.textContent='Home';if(home)first.setAttribute('aria-current','page')}
  nav.querySelectorAll('.caret').forEach(c=>c.textContent='');
  const burger=document.querySelector('#burger');
  if(burger)new MutationObserver(()=>burger.setAttribute('aria-label',burger.ariaExpanded==='true'?'Close menu':'Open menu')).observe(burger,{attributes:true,attributeFilter:['aria-expanded']});
 }
 if(end&&!end.querySelector(".rise")){
  const compact=matchMedia('(max-width:1000px),(max-height:520px)');
  const groups=$$('.footer-grid > div:not(:first-child):not(.footer-contact)',end.closest('footer')).filter(g=>g.querySelector('h3'));
  const fold=(group,closed)=>{
   group.classList.toggle('folded',closed);
   group.querySelector('.foot-toggle').setAttribute('aria-expanded',String(!closed));
  };
  groups.forEach(group=>{
   const h=group.querySelector('h3'),title=h.textContent;
   const toggle=document.createElement('button');
   toggle.type='button';toggle.className='foot-toggle';toggle.textContent=title;
   const label=document.createElement('span');label.textContent=title;
   h.replaceChildren(label,toggle);group.classList.add('foot-group');
   toggle.onclick=()=>{const open=group.classList.contains('folded');groups.forEach(g=>fold(g,g!==group||!open))};
  });
  const adapt=()=>groups.forEach(g=>{g.querySelector('h3 span').hidden=compact.matches;fold(g,compact.matches)});
  adapt();compact.addEventListener('change',adapt);
  end.insertAdjacentHTML('beforeend','<button type="button" class="rise">Back to top <span>↑</span></button>');
  end.querySelector('.rise').onclick=()=>{window.scrollTo({top:0,behavior:paused?'instant':'smooth'});document.querySelector('.site-header .brand')?.focus({preventScroll:true})};
 }
 }
 bindLayout();
 if(document.querySelector('#site-footer-placeholder,#site-header-placeholder')){
  const watch=new MutationObserver(()=>{bindLayout();schedule();if(!document.querySelector('#site-footer-placeholder,#site-header-placeholder'))watch.disconnect()});
  watch.observe(document.body,{childList:true});
 }
 if('ResizeObserver' in window)new ResizeObserver(()=>schedule()).observe(document.body);
 function positionHands(p){
  const v=paused?1:p;
  meter.style.setProperty('--travel',v);
  meter.style.setProperty('--filled',p);
  percent.textContent=(p>=.995?100:Math.floor(p*100))+'%';
  meter.classList.toggle('united',p>=.995);doc.classList.toggle('end-scene',!!end&&totalDistance()-scrollY<Math.min(innerHeight*.45,end.offsetHeight*.55));
  if(end){
   const t=paused?1:clamp(1-(totalDistance()-scrollY)/Math.min(innerHeight*.77,end.offsetHeight),0,1);
   end.style.setProperty('--space',(1-t)*66+'%');
   end.classList.toggle('united',t>.975);
  }
 }
 function totalDistance(){return Math.max(0,doc.scrollHeight-innerHeight)}
 const pageSections=home?$$('main > section, #hero'):$$('main > section, .page-hero');
 const entries=home?$$('.impact-item,.mv-card,.causes-slide,.split-copy,.split-media-wrap,.partner-pill,.video-feature,.video-tile,.update-card,.help-inner,.section-head,.causes-head'):$$('.page-hero .page-hero-copy, .reveal, .event-card, .press-card, .press-item, .cf-ak, .jn-card, .in-fc, .ab-do-c, .blog-card, .inner-card').filter(el=>!el.closest('.lightbox'));
 const unique=[...new Set(entries)];
 const visible=new Set();
 const cards=home?$$('.causes-slide,.update-card'):[];
 const railItems=home?$$('#pressGrid .press-item,#homeReviews .review-card'):[];
 const canObserve='IntersectionObserver'in window;
 doc.classList.add('premium-ready');
 unique.forEach((el,i)=>{
  el.classList.add('premium-enter');
  if(el.matches('.causes-slide,.mv-card,.update-card,.impact-item,.event-card,.jn-card,.in-fc,.ab-do-c,.blog-card,.inner-card'))el.classList.add('premium-tilt');
  el.style.transitionDelay=(i%4)*48+'ms';
  if(!canObserve||paused)el.classList.add('premium-seen');
 });
 if(canObserve){
  const observer=new IntersectionObserver(list=>list.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('premium-seen');observer.unobserve(e.target)}
  }),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
  unique.forEach(e=>observer.observe(e));
  const area=new IntersectionObserver(list=>{list.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));schedule()},{rootMargin:'220px'});
  [...pageSections,...cards].forEach(e=>area.observe(e));
 }else [...pageSections,...cards].forEach(e=>visible.add(e));

 let raf=0;
 function render(){
  raf=0;
  const height=Math.max(1,window.innerHeight);
  const total=Math.max(1,doc.scrollHeight-height);
  positionHands(clamp(scrollY/total,0,1));
  if(paused)return;
  visible.forEach(el=>{
   const r=el.getBoundingClientRect();
   const offset=clamp((r.top+r.height/2-height/2)/(height*.8),-1,1);
   const amount=clamp((height-r.top)/(height+r.height),0,1);
   if(el.matches('.causes-slide,.update-card'))el.style.setProperty('--card-offset',offset.toFixed(3));
   else {el.style.setProperty('--section-offset',offset.toFixed(3));el.style.setProperty('--section-progress',amount.toFixed(3))}
   if(el.id==='hero')el.style.setProperty('--hero-scroll',clamp(-r.top/Math.max(1,r.height),0,1).toFixed(3));
  });
  railItems.forEach(el=>{
   const rail=el.closest('#pressGrid,#homeReviews');if(!rail)return;
   const rr=rail.getBoundingClientRect();if(rr.bottom<0||rr.top>height)return;
   const r=el.getBoundingClientRect();
   el.style.setProperty('--rail-depth',clamp((r.left+r.width/2-(rr.left+rr.width/2))/(rr.width/2),-1,1).toFixed(3));
  });
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(render)}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 $$('#pressGrid,#homeReviews').forEach(el=>el.addEventListener('scroll',schedule,{passive:true}));
 if(hover.matches){
  $$('.premium-tilt').forEach(el=>{
   el.addEventListener('pointermove',e=>{
    if(paused)return;
    const r=el.getBoundingClientRect();
    const x=clamp((e.clientX-r.left)/r.width-.5,-.5,.5),y=clamp((e.clientY-r.top)/r.height-.5,-.5,.5);
    el.style.setProperty('--mx',(-y*8).toFixed(2)+'deg');el.style.setProperty('--my',(x*10).toFixed(2)+'deg');
   });
   el.addEventListener('pointerleave',()=>{el.style.setProperty('--mx','0deg');el.style.setProperty('--my','0deg')});
  });
 }
 // User-controlled motion preference, including hero leaves and auto-rotator.
 let heroMotionChanged=false,heroRotationChanged=false;
 function applyPause(){
  doc.classList.toggle('motion-off',paused);
  document.dispatchEvent(new Event('hfv-motion-change'));
  btn.setAttribute('aria-pressed',String(paused));btn.textContent=paused?'Resume motion':'Pause motion';
  if(paused){
   unique.forEach(el=>el.classList.add('premium-seen'));
   visible.forEach(el=>{el.style.setProperty('--section-offset','0');el.style.setProperty('--card-offset','0');el.style.setProperty('--hero-scroll','0')});
   railItems.forEach(el=>el.style.setProperty('--rail-depth','0'));
  }
  const heroToggle=document.querySelector('.dm-motion-toggle');
  const rotate=document.querySelector('.dm-initiative-pause');
  if(paused){
   if(heroToggle&&!heroToggle.hidden&&heroToggle.getAttribute('aria-pressed')!=='true'){heroToggle.click();heroMotionChanged=true}
   if(rotate&&rotate.getAttribute('aria-pressed')!=='true'){rotate.click();heroRotationChanged=true}
  }else{
   if(heroMotionChanged&&heroToggle&&heroToggle.getAttribute('aria-pressed')==='true')heroToggle.click();
   if(heroRotationChanged&&rotate&&rotate.getAttribute('aria-pressed')==='true')rotate.click();
   heroMotionChanged=heroRotationChanged=false;
  }
  schedule();
 }
 btn.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('hfv-motion',paused?'off':'on')}catch{}applyPause()});
 reduced.addEventListener?.('change',e=>{paused=e.matches;applyPause()});
 applyPause();
 // Coverflow stage: true perspective, depth positions and rotation. No scroll hijacking.
 const stage=document.getElementById('homeGallery');
 if(stage){
  const photos=$$('.g-item',stage),status=document.getElementById('galleryStatus'),controls=$$('[data-gallery-step]');
  let active=0,fromX=0,fromY=0,started=false,dragged=false;
  stage.classList.add('depth-gallery');
  function layout(){
   const w=stage.clientWidth;
   const gap=Math.min(225,Math.max(92,w*.19));
   photos.forEach((photo,i)=>{
    let d=(i-active+photos.length)%photos.length;if(d>photos.length/2)d-=photos.length;
    const dist=Math.abs(d);
    photo.dataset.current=String(i===active);
    photo.style.setProperty('--depth-x',d*gap+'px');
    photo.style.setProperty('--depth-z',(-dist*105)+'px');
    photo.style.setProperty('--depth-angle',(-d*26)+'deg');
    photo.style.setProperty('--depth-scale',dist===0?'1':dist===1?'.94':'.84');
    photo.style.setProperty('--depth-opacity',dist>=3?'0':dist===2?'.62':'1');
    photo.style.setProperty('--depth-sat',dist===0?'1':'.8');
    photo.style.setProperty('--depth-order',String(20-dist));
    photo.style.pointerEvents=dist>=3?'none':'auto';
    photo.setAttribute('aria-hidden',String(dist>=3));
    photo.setAttribute('tabindex',i===active?'0':'-1');
   });
   if(status)status.textContent=(active+1)+' / '+photos.length;
  }
  function go(delta){active=(active+delta+photos.length)%photos.length;layout()}
  controls.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.galleryStep))));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}else if(e.key==='Enter'&&e.target===stage){e.preventDefault();e.stopPropagation();photos[active].click()}});
  photos.forEach((p,i)=>p.addEventListener('click',e=>{
   if(dragged){e.preventDefault();e.stopImmediatePropagation();return}
   if(i!==active){e.preventDefault();e.stopImmediatePropagation();active=i;layout()}
  },true));
  stage.addEventListener('pointerdown',e=>{fromX=e.clientX;fromY=e.clientY;started=true;dragged=false});
  stage.addEventListener('pointerup',e=>{if(!started)return;started=false;const dx=e.clientX-fromX,dy=e.clientY-fromY;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){dragged=true;go(dx<0?1:-1);setTimeout(()=>dragged=false,250)}});
  stage.addEventListener('pointercancel',()=>{started=false});
  window.addEventListener('resize',layout,{passive:true});
  layout();
 }
})();
