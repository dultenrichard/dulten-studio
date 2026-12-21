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

(()=>{const root=document.documentElement;root.classList.add('js');const header=document.querySelector('.site-header');if(header){const b=document.createElement('button');b.type='button';b.className='appearance-toggle';let mode=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';try{const saved=localStorage.getItem('appearance');if(saved==='light'||saved==='dark')mode=saved}catch{}const apply=()=>{root.dataset.appearance=mode;b.textContent=mode==='light'?'Dark mode':'Light mode'};apply();b.addEventListener('click',()=>{mode=mode==='light'?'dark':'light';apply();try{localStorage.setItem('appearance',mode)}catch{}});header.append(b)}if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('edition-reveal');o.unobserve(e.target)}}),{threshold:.15});document.querySelectorAll('.intro-copy,.about-photo,.section-heading,.press-mentions,.subject-row,.interests-content').forEach(e=>o.observe(e))}})();

(()=>{if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('edition-flow');observer.unobserve(entry.target)}},{threshold:.12});document.querySelectorAll('.timeline-body,.pull-quote,.interests h2,.contact-inner h2,.contact-actions,.media-feature h2').forEach(el=>observer.observe(el))})();

/* Header is always visible; CSS no longer hides it on pointer/scroll. */

/* The page is the only scroll owner; the track is translated, never scroll-synchronized. */
(()=>{
 const section=document.querySelector('#interests'),rail=section?.querySelector('.subjects'),sticky=section?.querySelector('.interests-sticky');
 if(!rail||!sticky)return;
 const cards=[...rail.querySelectorAll('.spatial-art')],buttons=[...section.querySelectorAll('[data-rail]')],counter=section.querySelector('.interest-counter'),bar=section.querySelector('.interests-progress span'),header=document.querySelector('.site-header'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!cards.length)return;
 const viewport=document.createElement('div');viewport.className='interest-window';rail.before(viewport);viewport.append(rail);
 const probe=document.createElement('div');probe.setAttribute('aria-hidden','true');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;height:100vh;height:100svh;width:0';document.body.append(probe);
 const readStableHeight=()=>probe.getBoundingClientRect().height||innerHeight;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let pinned=false,active=0,frame=0,lastWidth=0,top=0,travel=0,step=1,offsets=[],stableHeight=0;
 function origin(){return section.getBoundingClientRect().top+window.scrollY-top}
 function paint(){frame=0;let x;
 if(pinned){x=clamp(window.scrollY-origin(),0,travel);rail.style.transform='translate3d('+(-x)+'px,0,0)'}else{x=viewport.scrollLeft;rail.style.transform='none'}
 const next=offsets.reduce((best,o,i)=>Math.abs(o-x)<Math.abs(offsets[best]-x)?i:best,0);
 cards.forEach((c,i)=>{const d=clamp((offsets[i]-x)/step,-2,2);c.style.setProperty('--tilt',(-d*18)+'deg');c.style.setProperty('--depth',String(1-Math.min(.22,Math.abs(d)*.12)));c.style.setProperty('--fade',String(1-Math.min(.4,Math.abs(d)*.2)));c.toggleAttribute('data-active',i===next)});
 active=next;const label=(active+1)+' of '+cards.length;if(counter&&counter.textContent!==label)counter.textContent=label;
 buttons.forEach(btn=>btn.disabled=Number(btn.dataset.rail)<0?active===0:active===cards.length-1);if(bar)bar.style.transform='scaleX('+(travel?x/travel:1)+')';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 function measure(){
 lastWidth=innerWidth;stableHeight=readStableHeight();
 const headerStyle=header?getComputedStyle(header).position:'static';top=['sticky','fixed'].includes(headerStyle)?header.offsetHeight:0;
 pinned=!reduced.matches&&stableHeight-top>=360;section.classList.remove('scroll-exhibition','native-exhibition');section.classList.toggle('page-exhibition',pinned);section.classList.toggle('fallback-exhibition',!pinned);
 const hint=section.querySelector('.touch-hint');if(hint)hint.textContent=pinned?'Scroll down to explore my interests. Select a card to read more.':'Swipe horizontally or use the arrows. Select a card to read more.';
 section.style.setProperty('--exhibition-top',top+'px');section.style.setProperty('--exhibition-height',Math.max(0,stableHeight-top)+'px');
 rail.style.transform='none';offsets=cards.map(c=>c.offsetLeft-cards[0].offsetLeft);travel=offsets.at(-1)||0;step=offsets[1]||1;
 section.style.setProperty('--exhibition-travel',travel+'px');schedule();
 }
 function go(i,reveal=false){i=clamp(i,0,cards.length-1);if(pinned)window.scrollTo({top:origin()+offsets[i],behavior:'instant'});else{if(reveal)section.scrollIntoView({block:'start',behavior:'instant'});viewport.scrollTo({left:offsets[i],behavior:reveal||reduced.matches?'instant':'smooth'})}schedule()}
 function restoreCard(){const requested=new URLSearchParams(location.search).get('interest');const slug=({nature:'exploration',rugby:'body-mind'})[requested]||requested;if(!slug||location.hash)return;history.scrollRestoration='manual';const i=cards.findIndex(card=>card.querySelector('.interest-card')?.getAttribute('href')==='interests/'+slug+'.html');if(i>=0)requestAnimationFrame(()=>go(i,true))}
 rail.addEventListener('click',e=>{const link=e.target.closest('.interest-card');if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const slug=link.getAttribute('href')?.match(/^interests\/([a-z-]+)\.html$/)?.[1];if(slug){history.scrollRestoration='manual';const params=new URLSearchParams(location.search);params.set('interest',slug);history.replaceState(history.state,'',location.pathname+'?'+params.toString())}});
 buttons.forEach(btn=>btn.addEventListener('click',()=>go(active+Number(btn.dataset.rail))));
 rail.addEventListener('focusin',e=>{const card=e.target.closest('.spatial-art');if(card){const i=cards.indexOf(card);if(i!==active)go(i)}});
 rail.addEventListener('keydown',e=>{if(e.target!==rail||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?cards.length-1:active+(e.key==='ArrowRight'?1:-1))});
 viewport.addEventListener('scroll',()=>{if(!pinned)schedule()},{passive:true});
 window.addEventListener('scroll',()=>{if(pinned)schedule()},{passive:true});window.addEventListener('resize',()=>{if(innerWidth!==lastWidth||readStableHeight()!==stableHeight)measure()},{passive:true});
 reduced.addEventListener('change',measure);measure();document.fonts?.ready.then(()=>{measure();restoreCard()});window.addEventListener('pageshow',restoreCard);restoreCard();
})();
(()=>{const rail=document.querySelector('.year-rail');if(!rail)return;const panels=[...rail.querySelectorAll('.year-panel')],links=[...document.querySelectorAll('.year-picker a')],buttons=[...document.querySelectorAll('[data-year-step]')];let current=0;const sync=()=>{current=panels.reduce((best,p,i)=>Math.abs(p.offsetLeft-panels[0].offsetLeft-rail.scrollLeft)<Math.abs(panels[best].offsetLeft-panels[0].offsetLeft-rail.scrollLeft)?i:best,0);links.forEach((a,i)=>i===current?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));buttons.forEach(b=>b.disabled=Number(b.dataset.yearStep)<0?current===0:current===panels.length-1)};const go=(i,hash=true)=>{if(!panels[i])return;rail.scrollTo({left:panels[i].offsetLeft-panels[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});if(hash)history.replaceState(null,'','#'+panels[i].id)};links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();go(i)}));buttons.forEach(b=>b.addEventListener('click',()=>go(current+Number(b.dataset.yearStep))));rail.addEventListener('keydown',e=>{if(e.target!==rail)return;const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(step||e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?panels.length-1:current+step)}});rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);const initial=panels.findIndex(p=>'#'+p.id===location.hash);if(initial>=0)requestAnimationFrame(()=>go(initial,false));sync()})();
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));

(()=>{const input=document.querySelector('#archive-query'),results=document.querySelector('#search-results'),count=document.querySelector('#search-count');if(!input||!results||!count)return;const rows=[...results.children];const filter=()=>{const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;rows.forEach(row=>{const match=terms.every(t=>row.dataset.search.includes(t));row.hidden=!match;if(match)n++});count.textContent=n+' '+(n===1?'result':'results')};input.addEventListener('input',filter);filter()})();
(()=>{const images=document.querySelectorAll('.record-photo img,.press-portrait img,.year-panel img');if(!images.length||!('HTMLDialogElement'in window))return;const dialog=document.createElement('dialog');dialog.className='photo-viewer';dialog.setAttribute('aria-label','Photograph viewer');const close=document.createElement('button');close.type='button';close.textContent='Close photograph';const photo=document.createElement('img');photo.alt='';const caption=document.createElement('p');dialog.append(close,photo,caption);document.body.append(dialog);let opener;images.forEach(img=>{const button=document.createElement('button');button.className='photo-open';button.type='button';button.textContent='View photograph';if(img.alt)button.setAttribute('aria-label','View photograph: '+img.alt);img.after(button);button.addEventListener('click',()=>{opener=button;photo.src=img.currentSrc||img.src;photo.alt=img.alt;caption.textContent=img.alt;dialog.showModal();close.focus()})});close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{photo.removeAttribute('src');opener?.focus()});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})})();
