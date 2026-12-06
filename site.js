(() => {
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const track = () => {};
  if (menu && nav) {
    const setOpen = open => {
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    };
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      track("navigation_toggle", { open });
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        menu.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
    });
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  document.querySelectorAll("[data-track]").forEach(link => {
    link.addEventListener("click", () => track("site_interaction", {
      interaction: link.dataset.track,
      label: link.textContent.trim().slice(0, 80)
    }));
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        track("section_view", { section_id: entry.target.id });
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.35 });
    document.querySelectorAll("main section[id]").forEach(section => observer.observe(section));
  }
})();

(()=>{const root=document.documentElement;root.classList.add('js');const header=document.querySelector('.site-header');if(header){const b=document.createElement('button');b.type='button';b.className='appearance-toggle';let mode=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';try{const saved=localStorage.getItem('appearance');if(saved==='light'||saved==='dark')mode=saved}catch{}const apply=()=>{root.dataset.appearance=mode;b.textContent=mode==='light'?'Dark mode':'Light mode';b.setAttribute('aria-pressed',String(mode==='light'))};apply();b.addEventListener('click',()=>{mode=mode==='light'?'dark':'light';apply();try{localStorage.setItem('appearance',mode)}catch{}});header.append(b)}if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('edition-reveal');o.unobserve(e.target)}}),{threshold:.15});document.querySelectorAll('.intro-copy,.about-photo,.section-heading,.press-mentions,.subject-row,.interests-content').forEach(e=>o.observe(e))}})();

(()=>{if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('edition-flow');observer.unobserve(entry.target)}},{threshold:.12});document.querySelectorAll('.timeline-body,.pull-quote,.interests h2,.contact-inner h2,.contact-actions,.media-feature h2').forEach(el=>observer.observe(el))})();

(()=>{const header=document.querySelector('.site-header');if(!header)return;const fine=matchMedia('(hover:hover) and (pointer:fine)');let y=Infinity;const sync=()=>{header.classList.toggle('nav-auto',fine.matches);const open=header.querySelector('[aria-expanded="true"]');header.classList.toggle('nav-hidden',fine.matches&&scrollY>header.offsetHeight&&y>header.offsetHeight+40&&!header.matches(':focus-within')&&!open)};window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){y=e.clientY;sync()}},{passive:true});window.addEventListener('scroll',sync,{passive:true});header.addEventListener('focusin',sync);header.addEventListener('focusout',()=>requestAnimationFrame(sync));fine.addEventListener('change',sync);sync()})();

/* One scroll owner at a time. Touch devices use stable native horizontal scrolling. */
(()=>{
 const section=document.querySelector('#interests'),rail=section?.querySelector('.subjects'),sticky=section?.querySelector('.interests-sticky');
 if(!rail||!sticky)return;
 const cards=[...rail.querySelectorAll('.spatial-art')],buttons=[...section.querySelectorAll('[data-rail]')],counter=section.querySelector('.interest-counter'),bar=section.querySelector('.interests-progress span'),header=document.querySelector('.site-header');
 if(!cards.length)return;
 const touch=matchMedia('(pointer:coarse)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pinned=false,max=0,top=0,active=0,raf=0,width=0;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const origin=()=>section.getBoundingClientRect().top+scrollY-top;
 const position=i=>clamp(cards[i].offsetLeft-cards[0].offsetLeft,0,max);
 function paint(){
  raf=0;
  if(pinned)rail.scrollLeft=clamp(scrollY-origin(),0,max);
  const center=rail.getBoundingClientRect().left+rail.clientWidth/2;
  let nearest=Infinity,next=0;
  const geometry=cards.map(c=>c.getBoundingClientRect());
  geometry.forEach((r,i)=>{const delta=(r.left+r.width/2-center)/Math.max(1,r.width);if(Math.abs(delta)<nearest){nearest=Math.abs(delta);next=i}});
  geometry.forEach((r,i)=>{const d=clamp((r.left+r.width/2-center)/Math.max(1,r.width),-2,2);cards[i].style.setProperty('--tilt',(-d*18)+'deg');cards[i].style.setProperty('--depth',String(1-Math.min(.22,Math.abs(d)*.12)));cards[i].style.setProperty('--fade',String(1-Math.min(.4,Math.abs(d)*.2)));});
  active=next;cards.forEach((c,i)=>c.toggleAttribute('data-active',i===active));
  if(counter&&counter.textContent!==((active+1)+' of '+cards.length))counter.textContent=(active+1)+' of '+cards.length;
  buttons.forEach(b=>b.disabled=Number(b.dataset.rail)<0?active===0:active===cards.length-1);
  if(bar)bar.style.transform='scaleX('+(max?rail.scrollLeft/max:1)+')';
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
 function measure(){
  width=innerWidth;top=header?.offsetHeight||0;
  pinned=!touch.matches&&!reduced.matches&&innerWidth>760&&innerHeight-top>=420;
  section.classList.toggle('scroll-exhibition',pinned);
  section.classList.toggle('native-exhibition',!pinned);
  section.style.setProperty('--exhibition-top',top+'px');
  section.style.setProperty('--exhibition-height',Math.max(0,innerHeight-top)+'px');
  max=Math.max(0,rail.scrollWidth-rail.clientWidth);
  section.style.setProperty('--exhibition-travel',max+'px');schedule();
 }
 function go(i){i=clamp(i,0,cards.length-1);const x=position(i);if(pinned){window.scrollTo({top:origin()+x,behavior:'instant'});schedule()}else rail.scrollTo({left:x,behavior:reduced.matches?'instant':'smooth'});}
 buttons.forEach(b=>b.addEventListener('click',()=>go(active+Number(b.dataset.rail))));
 rail.addEventListener('keydown',e=>{if(e.target!==rail)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?cards.length-1:active+(e.key==='ArrowRight'?1:-1))}});
 rail.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('scroll',()=>{if(pinned)schedule()},{passive:true});
 window.addEventListener('resize',()=>{if(!touch.matches||innerWidth!==width)measure()},{passive:true});
 touch.addEventListener('change',measure);reduced.addEventListener('change',measure);
 window.addEventListener('load',measure,{once:true});measure();
})();
(()=>{const rail=document.querySelector('.year-rail');if(!rail)return;const panels=[...rail.querySelectorAll('.year-panel')],links=[...document.querySelectorAll('.year-picker a')],buttons=[...document.querySelectorAll('[data-year-step]')];let current=0;const sync=()=>{current=panels.reduce((best,p,i)=>Math.abs(p.offsetLeft-panels[0].offsetLeft-rail.scrollLeft)<Math.abs(panels[best].offsetLeft-panels[0].offsetLeft-rail.scrollLeft)?i:best,0);links.forEach((a,i)=>i===current?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));buttons.forEach(b=>b.disabled=Number(b.dataset.yearStep)<0?current===0:current===panels.length-1)};const go=(i,hash=true)=>{if(!panels[i])return;rail.scrollTo({left:panels[i].offsetLeft-panels[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});if(hash)history.replaceState(null,'','#'+panels[i].id)};links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();go(i)}));buttons.forEach(b=>b.addEventListener('click',()=>go(current+Number(b.dataset.yearStep))));rail.addEventListener('keydown',e=>{if(e.target!==rail)return;const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(step||e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?panels.length-1:current+step)}});rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);const initial=panels.findIndex(p=>'#'+p.id===location.hash);if(initial>=0)requestAnimationFrame(()=>go(initial,false));sync()})();
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));

(()=>{const input=document.querySelector('#archive-query'),results=document.querySelector('#search-results'),count=document.querySelector('#search-count');if(!input||!results)return;const rows=[...results.children];const filter=()=>{const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;rows.forEach(row=>{const match=terms.every(t=>row.dataset.search.includes(t));row.hidden=!match;if(match)n++});count.textContent=n+' results'};input.addEventListener('input',filter);filter()})();
(()=>{const images=document.querySelectorAll('.record-photo img,.press-portrait img,.year-panel img');if(!images.length||!('HTMLDialogElement'in window))return;const dialog=document.createElement('dialog');dialog.className='photo-viewer';dialog.setAttribute('aria-label','Photograph viewer');const close=document.createElement('button');close.type='button';close.textContent='Close photograph';const photo=document.createElement('img');const caption=document.createElement('p');dialog.append(close,photo,caption);document.body.append(dialog);let opener;images.forEach(img=>{const button=document.createElement('button');button.className='photo-open';button.type='button';button.textContent='View photograph';img.after(button);button.addEventListener('click',()=>{opener=button;photo.src=img.currentSrc||img.src;photo.alt=img.alt;caption.textContent=img.alt;dialog.showModal();close.focus()})});close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{photo.removeAttribute('src');opener?.focus()});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})})();
