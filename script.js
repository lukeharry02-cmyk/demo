const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open');}
menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true'){closeMenu();return;}menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');nav.classList.add('open');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
const hero=document.querySelector('.hero'), title=document.querySelector('.image-title'), scene=document.querySelector('.scene');
if(matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();const x=(e.clientX-r.left)/r.width;const y=(e.clientY-r.top)/r.height;title.style.backgroundPosition=`${45+x*10}% ${45+y*10}%`;scene.style.transform=`scale(1.045) translate(${(x-.5)*-8}px,${(y-.5)*-5}px)`;});
hero.addEventListener('pointerleave',()=>{title.style.backgroundPosition='50% 50%';scene.style.transform='scale(1.025)';});
}

// Individually timed leaves drift down from the canopy, away from the headline.
const leafLayer=document.querySelector('.falling-leaves');
const motionToggle=document.querySelector('.motion-toggle');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function buildLeaves(){
  leafLayer.replaceChildren();
  if(reducedMotion.matches){motionToggle.hidden=true;return;}
  const mobile=matchMedia('(max-width:600px)').matches;
  const positions=mobile?[4,13,85,94,21,78]:[4,10,16,22,78,84,90,95,31,68];
  positions.forEach((x,i)=>{
    const leaf=document.createElement('span');
    leaf.className='falling-leaf';
    const duration=16+(i*7%11);
    leaf.style.cssText=`--x:${x}%;--size:${15+(i*11%20)}px;--duration:${duration}s;--delay:${-((i*5.71)%duration)}s;--flutter:${2.3+(i*3%7)*.35}s;--drift:${(i%2?1:-1)*(20+(i*17%55))}px;--rotation:${i*47%360}deg;--opacity:${.54+(i%4)*.11};--tint:${i%3===0?'sepia(.25) saturate(.85)':'saturate(.9)'}`;
    const img=document.createElement('img');img.src='assets/leaf.webp';img.alt='';img.decoding='async';
    leaf.append(img);leafLayer.append(leaf);
  });
  motionToggle.hidden=false;
}
motionToggle.addEventListener('click',()=>{
  const paused=leafLayer.classList.toggle('paused');
  motionToggle.setAttribute('aria-pressed',String(paused));
  motionToggle.textContent=paused?'Resume leaves':'Pause leaves';
});
reducedMotion.addEventListener('change',buildLeaves);
buildLeaves();

// Clickable milestones, with a compact tap-to-expand panel on small screens.
const journey=document.querySelector('.journey');
const journeyLaunch=document.querySelector('.journey-launch');
const journeyClose=document.querySelector('.journey-close');
const milestoneButtons=[...document.querySelectorAll('.milestone-trigger')];
const smallJourney=matchMedia('(max-width:1180px)');
function selectMilestone(index, focus=false){
  milestoneButtons.forEach((button,i)=>{
    const active=i===index;
    button.setAttribute('aria-expanded',String(active));
    button.closest('.milestone').classList.toggle('active',active);
    document.getElementById(button.getAttribute('aria-controls')).inert=!active;
    if(active&&focus)button.focus();
  });
}
milestoneButtons.forEach((button,index)=>{
  button.addEventListener('click',()=>selectMilestone(index));
  button.addEventListener('keydown',event=>{
    const offset=event.key==='ArrowDown'||event.key==='ArrowRight'?1:event.key==='ArrowUp'||event.key==='ArrowLeft'?-1:0;
    if(offset){event.preventDefault();selectMilestone((index+offset+milestoneButtons.length)%milestoneButtons.length,true);}
  });
});
function setJourneyOpen(open){
  journey.classList.toggle('is-open',open);
  journeyLaunch.setAttribute('aria-expanded',String(open));
  journey.inert=smallJourney.matches&&!open;
}
journeyLaunch.addEventListener('click',()=>setJourneyOpen(journeyLaunch.getAttribute('aria-expanded')!=='true'));
journeyClose.addEventListener('click',()=>{setJourneyOpen(false);journeyLaunch.focus();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&journey.classList.contains('is-open')){setJourneyOpen(false);journeyLaunch.focus();}});
smallJourney.addEventListener('change',()=>setJourneyOpen(false));
setJourneyOpen(false);

// The current-impact initiative changes every 5.5 seconds; manual navigation,
// hover/focus and reduced-motion preferences keep it readable and controllable.
const rotator=document.querySelector('.initiative-rotator');
const initiatives=[...rotator.querySelectorAll('[data-initiative]')];
const initiativePrev=rotator.querySelector('.initiative-prev');
const initiativeNext=rotator.querySelector('.initiative-next');
const initiativePause=rotator.querySelector('.initiative-pause');
const initiativeProgress=rotator.querySelector('.initiative-progress span');
const initiativeStatus=rotator.querySelector('#initiative-status');
let currentInitiative=0, elapsed=0, previousTick=performance.now(), manualPaused=reducedMotion.matches, hovered=false, focused=false;
const interval=5500;
function showInitiative(index,announce=false){
  currentInitiative=(index+initiatives.length)%initiatives.length;
  initiatives.forEach((slide,i)=>slide.hidden=i!==currentInitiative);
  elapsed=0;initiativeProgress.style.width='0%';
  if(announce)initiativeStatus.textContent=initiatives[currentInitiative].innerText;
}
function syncInitiativePause(){
  initiativePause.textContent=manualPaused?'▶':'Ⅱ';
  initiativePause.setAttribute('aria-pressed',String(manualPaused));
  initiativePause.setAttribute('aria-label',manualPaused?'Resume rotating initiatives':'Pause rotating initiatives');
}
syncInitiativePause();
initiativePrev.addEventListener('click',()=>showInitiative(currentInitiative-1,true));
initiativeNext.addEventListener('click',()=>showInitiative(currentInitiative+1,true));
initiativePause.addEventListener('click',()=>{manualPaused=!manualPaused;syncInitiativePause();});
rotator.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovered=true;});
rotator.addEventListener('pointerleave',()=>hovered=false);
rotator.addEventListener('focusin',()=>focused=true);
rotator.addEventListener('focusout',e=>{if(!rotator.contains(e.relatedTarget))focused=false;});
let swipeStart=null;
rotator.addEventListener('touchstart',e=>{swipeStart=e.touches[0].clientX;},{passive:true});
rotator.addEventListener('touchend',e=>{if(swipeStart!==null){const delta=e.changedTouches[0].clientX-swipeStart;if(Math.abs(delta)>40)showInitiative(currentInitiative+(delta<0?1:-1),true);swipeStart=null;}},{passive:true});
reducedMotion.addEventListener('change',e=>{if(e.matches){manualPaused=true;syncInitiativePause();}});
function tickInitiatives(now){
  const active=journey.querySelector('.milestone.active #journey-today')!==null&&!journey.inert;
  if(active&&!document.hidden&&!manualPaused&&!hovered&&!focused){
    elapsed+=Math.min(now-previousTick,100);
    if(elapsed>=interval)showInitiative(currentInitiative+1);
    initiativeProgress.style.width=(elapsed/interval*100)+'%';
  }
  previousTick=now;
  requestAnimationFrame(tickInitiatives);
}
requestAnimationFrame(tickInitiatives);
motionToggle.addEventListener('click',()=>hero.classList.toggle('motion-paused',leafLayer.classList.contains('paused')));
