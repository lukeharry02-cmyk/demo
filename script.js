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
