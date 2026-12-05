(() => {
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const track = (name, data) => window.umami?.track?.(name, data);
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

(()=>{const root=document.documentElement;root.classList.add('js');const header=document.querySelector('.site-header');if(header){const b=document.createElement('button');b.type='button';b.className='appearance-toggle';let mode='dark';try{mode=localStorage.getItem('appearance')==='light'?'light':'dark'}catch{}const apply=()=>{root.dataset.appearance=mode;b.textContent=mode==='light'?'Dark mode':'Light mode';b.setAttribute('aria-pressed',String(mode==='light'))};apply();b.addEventListener('click',()=>{mode=mode==='light'?'dark':'light';apply();try{localStorage.setItem('appearance',mode)}catch{}});header.append(b)}if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('edition-reveal');o.unobserve(e.target)}}),{threshold:.15});document.querySelectorAll('.intro-copy,.about-photo,.section-heading,.press-mentions,.subject-row,.interests-content').forEach(e=>o.observe(e))}})();

(()=>{if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('edition-flow');observer.unobserve(entry.target)}},{threshold:.12});document.querySelectorAll('.timeline-body,.pull-quote,.interests h2,.contact-inner h2,.contact-actions,.media-feature h2').forEach(el=>observer.observe(el))})();

(()=>{const header=document.querySelector('.site-header');if(!header)return;const fine=matchMedia('(hover:hover) and (pointer:fine)');let y=Infinity;const sync=()=>{header.classList.toggle('nav-auto',fine.matches);const open=header.querySelector('[aria-expanded="true"]');header.classList.toggle('nav-hidden',fine.matches&&scrollY>header.offsetHeight&&y>header.offsetHeight+40&&!header.matches(':focus-within')&&!open)};window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){y=e.clientY;sync()}},{passive:true});window.addEventListener('scroll',sync,{passive:true});header.addEventListener('focusin',sync);header.addEventListener('focusout',()=>requestAnimationFrame(sync));fine.addEventListener('change',sync);sync()})();
