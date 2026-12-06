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

(()=>{const section=document.querySelector('#interests'),rail=section?.querySelector('.subjects'),sticky=section?.querySelector('.interests-sticky'),bar=section?.querySelector('.interests-progress span'),header=document.querySelector('.site-header');if(!rail||!sticky)return;const buttons=[...section.querySelectorAll('[data-rail]')],motion=matchMedia('(prefers-reduced-motion: reduce)');let max=0,top=0,enabled=false,frame=0,manualUntil=0;const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));const start=()=>section.getBoundingClientRect().top+scrollY-top;let active=-1;const sync=()=>{const center=rail.getBoundingClientRect().left+rail.clientWidth/2;rail.querySelectorAll('.spatial-art').forEach(card=>{const box=card.getBoundingClientRect(),d=clamp((box.left+box.width/2-center)/Math.max(1,box.width),-2,2);card.style.setProperty('--tilt',(-d*18)+'deg');card.style.setProperty('--depth',String(1-Math.min(.22,Math.abs(d)*.12)));card.style.setProperty('--fade',String(1-Math.min(.4,Math.abs(d)*.2)))});const cards=[...rail.querySelectorAll('.spatial-art')];if(cards.length){const next=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left+c.offsetWidth/2-center)<Math.abs(cards[best].getBoundingClientRect().left+cards[best].offsetWidth/2-center)?i:best,0);if(next!==active){active=next;const counter=section.querySelector('.interest-counter');if(counter)counter.textContent=(active+1)+' of '+cards.length;cards.forEach((c,i)=>c.toggleAttribute('data-active',i===active))}}buttons.forEach(b=>b.disabled=Number(b.dataset.rail)<0?rail.scrollLeft<3:rail.scrollLeft>=max-3);if(bar)bar.style.transform='scaleX('+(max?rail.scrollLeft/max:1)+')'};const draw=()=>{frame=0;if(enabled&&performance.now()>manualUntil)rail.scrollLeft=clamp(scrollY-start(),0,max);sync()};const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};const measure=()=>{top=header?.offsetHeight||0;section.style.setProperty('--exhibition-top',top+'px');section.style.setProperty('--exhibition-height',Math.max(0,innerHeight-top)+'px');enabled=!motion.matches&&innerHeight-top>=380;section.classList.toggle('scroll-exhibition',enabled);max=Math.max(0,rail.scrollWidth-rail.clientWidth);section.style.setProperty('--exhibition-travel',max+'px');if(!max)section.classList.remove('scroll-exhibition');schedule()};const navigate=x=>{x=clamp(x,0,max);if(enabled){manualUntil=0;window.scrollTo({top:start()+x,behavior:'auto'});schedule()}else rail.scrollTo({left:x,behavior:motion.matches?'auto':'smooth'})};buttons.forEach(b=>b.addEventListener('click',()=>{const card=rail.querySelector('.subject-row');navigate(rail.scrollLeft+Number(b.dataset.rail)*(card.getBoundingClientRect().width+(parseFloat(getComputedStyle(rail).gap)||0)))}));rail.addEventListener('touchstart',()=>{manualUntil=performance.now()+10000},{passive:true});rail.addEventListener('touchcancel',()=>{manualUntil=0;schedule()},{passive:true});rail.addEventListener('touchend',()=>{if(enabled){manualUntil=performance.now()+200;setTimeout(()=>{if(performance.now()>=manualUntil&&section.getBoundingClientRect().top<=top+2&&section.getBoundingClientRect().bottom>innerHeight)navigate(rail.scrollLeft)},220)}},{passive:true});rail.addEventListener('keydown',e=>{if(e.target!==rail)return;const step=rail.querySelector('.subject-row').getBoundingClientRect().width;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();navigate(e.key==='Home'?0:e.key==='End'?max:rail.scrollLeft+(e.key==='ArrowRight'?step:-step))}});rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure,{passive:true});motion.addEventListener('change',measure);window.addEventListener('load',measure);measure()})();
(()=>{const rail=document.querySelector('.year-rail');if(!rail)return;const panels=[...rail.querySelectorAll('.year-panel')],links=[...document.querySelectorAll('.year-picker a')],buttons=[...document.querySelectorAll('[data-year-step]')];let current=0;const sync=()=>{current=panels.reduce((best,p,i)=>Math.abs(p.offsetLeft-panels[0].offsetLeft-rail.scrollLeft)<Math.abs(panels[best].offsetLeft-panels[0].offsetLeft-rail.scrollLeft)?i:best,0);links.forEach((a,i)=>i===current?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));buttons.forEach(b=>b.disabled=Number(b.dataset.yearStep)<0?current===0:current===panels.length-1)};const go=(i,hash=true)=>{if(!panels[i])return;rail.scrollTo({left:panels[i].offsetLeft-panels[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});if(hash)history.replaceState(null,'','#'+panels[i].id)};links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();go(i)}));buttons.forEach(b=>b.addEventListener('click',()=>go(current+Number(b.dataset.yearStep))));rail.addEventListener('keydown',e=>{if(e.target!==rail)return;const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(step||e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?panels.length-1:current+step)}});rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);const initial=panels.findIndex(p=>'#'+p.id===location.hash);if(initial>=0)requestAnimationFrame(()=>go(initial,false));sync()})();
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
