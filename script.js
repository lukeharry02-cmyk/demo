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
