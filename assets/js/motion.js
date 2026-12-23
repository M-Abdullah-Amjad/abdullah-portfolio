(()=>{'use strict';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// Scroll progress and soft pointer ambience
let ticking=false;const bar=document.createElement('div');bar.id='motion-progress';document.body.appendChild(bar);
function paintScroll(){const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?scrollY/max*100:0)+'%';ticking=false}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(paintScroll);ticking=true}},{passive:true});paintScroll();
if(!reduce&&matchMedia('(pointer:fine)').matches){addEventListener('pointermove',e=>{document.body.style.setProperty('--pointer-x',e.clientX+'px');document.body.style.setProperty('--pointer-y',e.clientY+'px')},{passive:true});}
// Add a moving technical ticker between hero and expertise
const hero=$('#home');if(hero&&!$('.motion-marquee')){const ticker=document.createElement('div');ticker.className='motion-marquee';ticker.setAttribute('aria-label','Technology areas');const words=['C# / .NET','ASP.NET CORE','REST API DESIGN','PAYMENT INTEGRATIONS','WEBHOOKS','SYSTEM INTEGRATION','SQL DATABASES','FLUTTER'];const run=words.map(w=>`<span>${w}<b>✳</b></span>`).join('');ticker.innerHTML=`<div class="motion-marquee-track">${run}${run}</div>`;hero.insertAdjacentElement('afterend',ticker)}
// Scroll reveal: every meaningful section, heading and card enters in sequence
const revealTargets=$$('.section-head,.door,.project,.timeline-nav,.timeline-item.active,.ability-copy,.ability-card-wrap,.contact-copy,.contact-form,.availability,.hero-role,.hero-copy>p,.hero-actions');
revealTargets.forEach((el,i)=>{el.classList.add('motion-reveal');if(el.matches('.hero-visual,.timeline-nav,.contact-copy'))el.classList.add(i%2?'from-right':'from-left');if(el.matches('.door,.project'))el.style.setProperty('--motion-delay',(i%6)*75+'ms')});
if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');io.unobserve(entry.target)}}),{threshold:.13,rootMargin:'0px 0px -45px 0px'});revealTargets.forEach(el=>io.observe(el))}else revealTargets.forEach(el=>el.classList.add('is-in'));
// Stagger the headline word-by-word without hiding content from assistive technology
const headline=$('.hero h1');if(headline&&!reduce&&!headline.dataset.motionSplit){headline.dataset.motionSplit='1';let delay=0;const walker=document.createTreeWalker(headline,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(node=>{const text=node.nodeValue;if(!text.trim())return;const frag=document.createDocumentFragment();text.split(/(\s+)/).forEach(part=>{if(!part.trim()){frag.append(document.createTextNode(part));return}const line=document.createElement('span');line.className='hero-line';const inner=document.createElement('span');inner.textContent=part;inner.style.setProperty('--word-delay',delay+'ms');delay+=115;line.append(inner);frag.append(line)});node.replaceWith(frag)})}
// Gentle 3D card tilt on pointer devices; disabled on touch and reduced-motion
if(!reduce&&matchMedia('(pointer:fine)').matches){$$('.door,.project').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--tilt-x',((.5-y)*7).toFixed(2)+'deg');card.style.setProperty('--tilt-y',((x-.5)*8).toFixed(2)+'deg');card.style.setProperty('--spot-x',(x*100)+'%');card.style.setProperty('--spot-y',(y*100)+'%');card.classList.add('tilt-active')});card.addEventListener('pointerleave',()=>{card.classList.remove('tilt-active');card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y')})});
const visual=$('.hero-visual'),portrait=$('.portrait-frame');if(visual&&portrait){visual.addEventListener('pointermove',e=>{const r=visual.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;portrait.style.setProperty('--portrait-ry',(x*10).toFixed(2)+'deg');portrait.style.setProperty('--portrait-rx',(-y*9).toFixed(2)+'deg');portrait.style.setProperty('--shine-x',((x+1)*100-120)+'%')});visual.addEventListener('pointerleave',()=>{portrait.style.setProperty('--portrait-ry','0deg');portrait.style.setProperty('--portrait-rx','0deg')})}}
// Auto-drift the horizontal expertise wall while idle; pause on touch, hover or user interaction
const wall=$('#doorWall');if(wall&&!reduce&&matchMedia('(pointer:fine)').matches){let paused=false,raf=0,last=performance.now();const pause=()=>{paused=true};const resume=()=>{paused=false;last=performance.now()};wall.addEventListener('mouseenter',pause);wall.addEventListener('mouseleave',resume);wall.addEventListener('pointerdown',pause);wall.addEventListener('pointerup',()=>setTimeout(resume,2200));wall.addEventListener('wheel',pause,{passive:true});wall.addEventListener('focusin',pause);wall.addEventListener('focusout',resume);function drift(now){const dt=Math.min(now-last,40);last=now;if(!paused&&wall.scrollWidth>wall.clientWidth+2){wall.scrollLeft+=dt*.012;if(wall.scrollLeft>=wall.scrollWidth-wall.clientWidth-1)wall.scrollLeft=0}raf=requestAnimationFrame(drift)}raf=requestAnimationFrame(drift);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else{last=performance.now();raf=requestAnimationFrame(drift)}})}
// Animate timeline marker and add a subtle depth entrance to the profile card
const ability=$('#abilityCard');if(ability&&!reduce){ability.addEventListener('pointermove',e=>{if(innerWidth<700||ability.classList.contains('flipped'))return;const r=ability.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;ability.style.transform=`rotateY(${x*20}deg) rotateX(${-y*16}deg) translateY(-5px)`});ability.addEventListener('pointerleave',()=>{ability.style.transform=''})}

// Continuous scroll choreography: cards float through depth, portrait parallax,
// headings sweep with scroll, and ambient rings drift in the opposite direction.
if(!reduce){
  const depth=document.createElement('div');depth.id='scroll-depth-layer';depth.setAttribute('aria-hidden','true');
  depth.innerHTML='<i class="scroll-orb one"></i><i class="scroll-orb two"></i>';document.body.append(depth);
  const orb1=$('.scroll-orb.one',depth),orb2=$('.scroll-orb.two',depth),visual=$('.hero-visual'),portrait=$('.portrait-frame');
  const cards=$$('.project,.door'),heads=$$('.section-head'),story=$('.story');
  let scrollBusy=false;
  function scrollScene(){
    const vh=innerHeight||800,sy=scrollY||0;
    if(orb1)orb1.style.transform=`translate3d(${sy*.035}px,${-sy*.105}px,0) rotate(${sy*.025}deg)`;
    if(orb2)orb2.style.transform=`translate3d(${-sy*.045}px,${-sy*.065}px,0) rotate(${-sy*.02}deg)`;
    if(visual){const r=visual.getBoundingClientRect();visual.style.setProperty('--hero-parallax',`${Math.max(-48,Math.min(90,-r.top*.105))}px`)}
    if(portrait){const r=portrait.getBoundingClientRect(),p=(vh-r.top)/(vh+r.height);portrait.style.setProperty('--portrait-scroll-y',`${(p-.5)*-34}px`);portrait.style.setProperty('--portrait-scroll-scale',`${1+Math.sin(Math.max(0,Math.min(1,p))*Math.PI)*.035}`)}
    heads.forEach(h=>{const r=h.getBoundingClientRect(),p=(vh-r.top)/(vh+r.height);h.style.setProperty('--head-shift',`${(p-.5)*-24}px`);h.style.setProperty('--heading-sheen',`${Math.max(0,Math.min(100,100-p*100))}%`)});
    cards.forEach(card=>{if(innerWidth<701)return;const r=card.getBoundingClientRect(),center=r.top+r.height/2,delta=(center-vh*.52)/vh;const bounded=Math.max(-1.2,Math.min(1.2,delta));card.style.setProperty('--scroll-y',`${-bounded*19}px`);card.style.setProperty('--scroll-scale',`${1-Math.max(0,1-Math.abs(bounded))*-.018}`);card.style.setProperty('--scroll-rotate',`${bounded*-1.15}deg`)});
    if(story){const r=story.getBoundingClientRect(),p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));story.style.setProperty('--story-glow',`${p*100}%`)}
    document.body.style.setProperty('--scroll-glow-x',`${50+Math.sin(sy*.0007)*24}%`);
    document.body.style.setProperty('--scroll-glow-y',`${35+(sy*.025)%50}%`);
    scrollBusy=false;
  }
  addEventListener('scroll',()=>{if(!scrollBusy){scrollBusy=true;requestAnimationFrame(scrollScene)}},{passive:true});
  addEventListener('resize',scrollScene,{passive:true});scrollScene();
  // Section progress strokes appear when a section enters the viewport.
  heads.forEach(h=>{if(!h.querySelector('.scroll-swipe-line')){const line=document.createElement('div');line.className='scroll-swipe-line';h.append(line)}});
  if('IntersectionObserver'in window){const lineObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--line-progress','190%');lineObserver.unobserve(e.target)}}),{threshold:.3});$$('.scroll-swipe-line').forEach(x=>lineObserver.observe(x))}
}

// Keep visible content accessible when user prefers reduced motion
if(reduce)$$('.motion-reveal').forEach(el=>el.classList.add('is-in'));
})();


// ULTRA SCROLL CINEMATICS — scrubbed depth, section drift, spotlight and kinetic stagger
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
if(reduced)return;

// Add layered ambient orbs to major sections without changing content.
$$('main section,section').forEach((section,i)=>{
  if(i%2===0&&!section.querySelector('.ultra-section-orb')){
    const orb=document.createElement('i');orb.className='ultra-section-orb '+(i%4===0?'orb-a':'orb-b');orb.setAttribute('aria-hidden','true');
    const cs=getComputedStyle(section);if(cs.position==='static')section.style.position='relative';section.style.isolation='isolate';section.append(orb);
  }
});

// Classify existing content into different cinematic entrance styles.
const left=$$('.section-head,.contact-copy,.hero-copy');
const right=$$('.hero-visual,.contact-form,.ability-card-wrap');
left.forEach(el=>el.classList.add('motion-enter-left'));
right.forEach(el=>el.classList.add('motion-enter-right'));
$$('.door,.project,.timeline-item,.timeline-nav,.ability-card-wrap').forEach((el,i)=>{
  el.classList.add('motion-spotlight');
  if(!el.classList.contains('motion-reveal'))el.classList.add('motion-scale-in');
  el.style.setProperty('--ultra-delay',(i%5)*90+'ms');
});
$$('.section-head h2,.section-head h3').forEach(el=>el.classList.add('motion-underline'));

// Observe all new reveal targets; preserve already existing observer classes.
const observed=$$('.motion-enter-left,.motion-enter-right,.motion-scale-in,.motion-underline');
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('is-in');observer.unobserve(e.target)}
 }),{threshold:.12,rootMargin:'0px 0px -8% 0px'});
 observed.forEach(el=>observer.observe(el));
}else observed.forEach(el=>el.classList.add('is-in'));

// Scroll-scrubbed parallax: each layer travels at its own velocity.
const depthTargets=[];
$$('.hero-visual,.hero-copy,.door,.project,.timeline-item,.ability-card-wrap,.contact-form,.section-head').forEach((el,i)=>{
 const speed=[.07,.11,.045,.085,.06,.1][i%6];
 el.classList.add('motion-depth');depthTargets.push({el,speed,offset:(i%3-1)*10});
});
const orbs=$$('.ultra-section-orb');
let raf=false,lastY=-1;
function update(){
 const y=scrollY, vh=innerHeight;
 depthTargets.forEach(({el,speed,offset})=>{
   const r=el.getBoundingClientRect();const center=r.top+r.height/2-vh/2;
   const shift=Math.max(-65,Math.min(65,-center*speed));
   el.style.setProperty('--depth-y',(shift+offset)+'px');
   el.style.setProperty('--depth-scale',(1+Math.max(0,1-Math.abs(center)/(vh*1.4))*.018).toFixed(3));
 });
 orbs.forEach((orb,i)=>{const r=orb.parentElement.getBoundingClientRect();orb.style.setProperty('--orb-y',((r.top-vh/2)*-.11*(i%2?1:-1))+'px')});
 lastY=y;raf=false;
}
addEventListener('scroll',()=>{if(!raf){requestAnimationFrame(update);raf=true}},{passive:true});
addEventListener('resize',()=>{if(!raf){requestAnimationFrame(update);raf=true}},{passive:true});update();

// Fine pointer spotlight and gentle 3D card tracking.
if(fine){
 $$('.motion-spotlight').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--spot-x',(e.clientX-r.left)+'px');el.style.setProperty('--spot-y',(e.clientY-r.top)+'px')},{passive:true});
 });
}

// A small kinetic cursor-following glow, desktop only.
if(fine&&!$('#ultra-cursor-glow')){
 const glow=document.createElement('div');glow.id='ultra-cursor-glow';
 Object.assign(glow.style,{position:'fixed',width:'220px',height:'220px',borderRadius:'50%',pointerEvents:'none',zIndex:'0',left:'0',top:'0',opacity:'.22',background:'radial-gradient(circle,rgba(80,135,255,.2),transparent 68%)',transform:'translate3d(-50%,-50%,0)',transition:'opacity .3s'});
 document.body.append(glow);
 let gx=0,gy=0,tx=0,ty=0,active=false;
 addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;if(!active){active=true;glow.style.opacity='.22';move()}},{passive:true});
 function move(){gx+=(tx-gx)*.16;gy+=(ty-gy)*.16;glow.style.left=gx+'px';glow.style.top=gy+'px';if(Math.abs(tx-gx)+Math.abs(ty-gy)>.5)requestAnimationFrame(move);else active=false}
 addEventListener('pointerleave',()=>glow.style.opacity='0');
}
})();


// APEX: cinematic scroll choreography, section tracking, parallax scrub and 3D pointer response
(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const sections=[...document.querySelectorAll('section')];
if(!sections.length)return;
sections.forEach((s,i)=>{
 s.classList.add('apex-scene');
 const n=document.createElement('span');n.className='apex-section-number';n.textContent=String(i+1).padStart(2,'0')+' / '+String(sections.length).padStart(2,'0');n.setAttribute('aria-hidden','true');s.append(n);
 if(i%2===0){const o=document.createElement('i');o.className='apex-orbit';o.style.cssText='right:-9%;top:18%';s.append(o)}
});
const targets=[...document.querySelectorAll('.section-head,.hero-copy,.hero-visual,.door,.project,.timeline-nav,.timeline-item,.ability-copy,.ability-card-wrap,.contact-copy,.contact-form,.availability,.certs')];
targets.forEach((el,i)=>{
 el.classList.add('apex-reveal');
 if(el.matches('.hero-copy,.contact-copy,.section-head'))el.classList.add('apex-left');
 else if(el.matches('.hero-visual,.contact-form,.ability-card-wrap'))el.classList.add('apex-right');
 el.style.setProperty('--apex-delay',(i%6)*75+'ms');
 if(el.matches('.door,.project,.timeline-item'))el.classList.add('apex-card');
});
const headings=[...document.querySelectorAll('.hero h1,.section-head h2')];
headings.forEach(h=>{
 if(h.dataset.apexSplit)return;h.dataset.apexSplit='1';
 const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 let ix=0;nodes.forEach(node=>{const parts=node.nodeValue.split(/(\s+)/);const frag=document.createDocumentFragment();parts.forEach(t=>{if(!t.trim()){frag.append(document.createTextNode(t));return}const outer=document.createElement('span'),inner=document.createElement('span');outer.className='apex-word';inner.textContent=t;inner.style.setProperty('--word-i',ix++);outer.append(inner);frag.append(outer)});node.replaceWith(frag)});
});
const revealEls=[...document.querySelectorAll('.apex-reveal,.apex-word,.apex-streak')];
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('apex-visible');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -7% 0px'});revealEls.forEach(el=>io.observe(el))}else revealEls.forEach(el=>el.classList.add('apex-visible'));
sections.forEach(s=>{const line=document.createElement('div');line.className='apex-streak';line.style.margin='0 auto';line.style.width='78%';s.append(line);});
const rail=document.createElement('nav');rail.className='apex-progress-rail';rail.setAttribute('aria-label','Page sections');
sections.forEach((s,i)=>{const a=document.createElement('a');a.href='#'+(s.id||'home');a.setAttribute('aria-label','Go to section '+(i+1));rail.append(a)});document.body.append(rail);
const links=[...rail.querySelectorAll('a')];
const cue=document.createElement('div');cue.className='apex-scroll-cue';cue.innerHTML='SCROLL TO EXPLORE <span></span>';document.body.append(cue);
let active=0;const sectionIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){active=sections.indexOf(e.target);links.forEach((a,i)=>a.classList.toggle('active',i===active))}}),{threshold:.35});sections.forEach(s=>sectionIO.observe(s));
let raf=false;
function frame(){
 const vh=innerHeight,sy=scrollY;
 sections.forEach((s,i)=>{const r=s.getBoundingClientRect(),p=(vh-r.top)/(vh+r.height),clamp=Math.max(-1,Math.min(1,(p-.5)*2));s.style.setProperty('--apex-bg-y',(clamp*-55)+'px');s.style.setProperty('--apex-x',(50+clamp*18)+'%');s.style.setProperty('--apex-y',(45+clamp*12)+'%');
 const orb=s.querySelector('.apex-orbit');if(orb){orb.style.setProperty('--orbit-y',(clamp*-95)+'px');orb.style.setProperty('--orbit-r',(clamp*24)+'deg')}
 });
 document.body.style.setProperty('--apex-scroll',sy);
 cue.style.opacity=sy>100?'0':'1';raf=false;
}
addEventListener('scroll',()=>{if(!raf){requestAnimationFrame(frame);raf=true}},{passive:true});addEventListener('resize',frame,{passive:true});frame();
if(fine&&!reduced){
 const cursor=document.createElement('i');cursor.className='apex-cursor';document.body.append(cursor);
 let cx=0,cy=0,tx=0,ty=0,run=false;
 addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;cursor.style.opacity='1';if(!run){run=true;move()}},{passive:true});
 function move(){cx+=(tx-cx)*.24;cy+=(ty-cy)*.24;cursor.style.left=cx+'px';cursor.style.top=cy+'px';if(Math.abs(tx-cx)+Math.abs(ty-cy)>.5)requestAnimationFrame(move);else run=false}
 document.querySelectorAll('a,button,.apex-card').forEach(el=>{el.addEventListener('pointerenter',()=>cursor.classList.add('is-hot'));el.addEventListener('pointerleave',()=>cursor.classList.remove('is-hot'))});
 document.querySelectorAll('.apex-card').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateX(${-y*11}deg) rotateY(${x*13}deg) translateY(-7px) scale(1.015)`;el.style.setProperty('--apex-shine','1')},{passive:true});
  el.addEventListener('pointerleave',()=>{el.style.transform='';el.style.setProperty('--apex-shine','0')});
 });
}
rail.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const dest=document.querySelector(a.getAttribute('href'));if(dest){e.preventDefault();dest.scrollIntoView({behavior:reduced?'auto':'smooth'})}});
})();
