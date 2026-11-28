/* Redesign shell. Does not replace say()/audiomap/vimg/flex/bookview. */
(function(){
  const FILM=90.833;
  const LESSONS=[
    {n:1,t:"Bienvenue"},{n:2,t:"Salut"},{n:3,t:"À l'aéroport"},{n:4,t:"Dans un taxi"},
    {n:5,t:"À l'hôtel"},{n:6,t:"Dans un café"},{n:7,t:"Au restaurant"},{n:8,t:"C'est où ?"},
    {n:9,t:"Se déplacer"},{n:10,t:"Visiter Paris"},{n:11,t:"Activités de révision"},{n:12,t:"Projet"}
  ];
  const STATIONS=[
    {from:0.2,to:3.6,n:1,t:"Bienvenue"},
    {from:9.3,to:13.6,n:3,t:"À l'aéroport"},
    {from:17.2,to:19.95,n:4,t:"Dans un taxi"}
  ];
  const CAPS=[
    {from:0,to:3.2,k:"Leçon 1 · Bienvenue",h:"Ahmad et Noura arrivent à Paris."},
    {from:3.2,to:6,k:"Le voyage commence",h:"Direction l'aéroport !"},
    {from:6,to:9,k:"Le hall d'arrivée",h:"Le hall d'arrivée"},
    {from:9,to:13.2,k:"Leçon 3 · À l'aéroport",h:"Votre passeport, s'il vous plaît."},
    {from:13.2,to:17,k:"Après le contrôle",h:"Ahmad quitte l'aéroport."},
    {from:17,to:19.9,k:"Leçon 4 · Dans un taxi",h:"Bonjour Monsieur, vous êtes libre ?"}
  ];

  function $(id){return document.getElementById(id)}
  function mode(m){
    const r=document.documentElement;
    r.classList.remove('bf-gate','bf-livre','bf-sims','bf-app');
    r.classList.add(m);
    if(m==='bf-livre') startJourney();
    if(m!=='bf-livre') stopJourney();
    window.scrollTo(0,0);
  }
  window.bfHome=function(){ mode('bf-gate'); };
  window.bfLivre=function(){ mode('bf-livre'); };
  window.bfSims=function(){ mode('bf-sims'); };
  window.bfLesson=function(n){
    mode('bf-app');
    if(typeof goLesson==='function') goLesson(n);
    else if(typeof go==='function' && window.LS) go(LS[n]);
  };
  window.bfBook=function(){
    mode('bf-app');
    if(typeof goK==='function') goK('bookview');
  };
  window.bfAbout=function(){
    mode('bf-app');
    if(typeof goK==='function') goK('credits');
  };
  window.bfFlex=function(){
    if(typeof flexOpen==='function') flexOpen();
  };
  window.bfToggleAr=function(btn){
    if(typeof tgl==='function') tgl('showAr', btn);
    else {
      document.body.classList.toggle('showAr');
      btn && btn.classList.toggle('act');
    }
    syncArBtns();
  };
  function syncArBtns(){
    const on=document.body.classList.contains('showAr');
    document.querySelectorAll('[data-bf-ar]').forEach(b=>b.classList.toggle('act', on));
  }

  /* Wrap existing go(0) so Sommaire/home returns to the new home */
  function wrapNav(){
    if(window._bfWrapped) return;
    if(typeof window.go==='function'){
      const _go=window.go;
      window.go=function(i,dir){
        if(i===0 || i==='0'){ bfHome(); return; }
        mode('bf-app');
        return _go.apply(this, arguments);
      };
      window._bfWrapped=true;
    }
  }

  /* ---- journey (Lenis + GSAP, no fetch: video src is a relative path) ---- */
  let journeyReady=false, lenis=null, st=null, reduce=false;
  function filmSrc(){
    const save=navigator.connection && navigator.connection.saveData;
    const mobile=matchMedia('(max-width:900px)').matches;
    if(!save && !mobile) return 'assets/film/film-1600.mp4';
    return 'assets/film/film-1080.mp4';
  }
  function bindFilmFallback(video){
    if(!video || video._bfFilmFb) return; video._bfFilmFb=1;
    video.addEventListener('error', function(){
      const cur=(video.getAttribute('data-src')||video.src||'');
      const next=cur.indexOf('film-1600')>=0?'assets/film/film-1080.mp4':cur.indexOf('film-1080')>=0?'assets/film/film-720.mp4':null;
      if(!next) return;
      video.setAttribute('data-src', next); video.src=next; video.load();
    });
  }
  function startJourney(){
    const video=$('bf-film');
    if(!video) return;
    reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    bindFilmFallback(video);
    if(video.getAttribute('data-src')!==filmSrc()){
      video.setAttribute('data-src', filmSrc());
      video.src=filmSrc();
      video.load();
    }
    try{ video.muted=true; video.pause(); }catch(e){}
    if(journeyReady){ if(st) st.refresh(); return; }
    if(!(window.gsap && window.ScrollTrigger && window.Lenis)){ journeyReady=false; fallbackScrub(video); return; }
    gsap.registerPlugin(ScrollTrigger);
    lenis=new Lenis({duration:1.1, smoothWheel:!reduce});
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    let target=0, seeking=false, last=-1, seekT=0;
    st=ScrollTrigger.create({
      trigger:'#bf-track', start:'top top', end:'bottom bottom',
      onUpdate:s=>{
        target=s.progress;
        $('bf-prog') && ($('bf-prog').style.width=(s.progress*100)+'%');
        const hint=$('bf-hint'); if(hint) hint.style.opacity=s.progress>0.03?0:1;
      }
    });
    function captions(t){
      document.querySelectorAll('.bf-cap').forEach(c=>{
        const a=+c.dataset.from, b=+c.dataset.to;
        c.classList.toggle('on', t>=a && t<b);
      });
      document.querySelectorAll('.bf-station').forEach(c=>{
        const a=+c.dataset.from, b=+c.dataset.to;
        c.classList.toggle('on', t>=a && t<b);
      });
    }
    function tick(){
      if(!document.documentElement.classList.contains('bf-livre')){ requestAnimationFrame(tick); return; }
      const t=target*FILM;
      captions(t);
      if(video.readyState>=2){
        const want=Math.max(0, Math.min(FILM-0.04, t));
        const now=performance.now();
        if(Math.abs(want-last)>0.5/24 && (!seeking || now-seekT>250)){
          seeking=true; seekT=now; last=want;
          try{ video.currentTime=want; }catch(e){ seeking=false; }
        }
      }
      requestAnimationFrame(tick);
    }
    video.addEventListener('seeked',()=>{ seeking=false; });
    journeyReady=true;
    requestAnimationFrame(tick);
  }
  function stopJourney(){
    /* leave ScrollTrigger; just pause the video */
    const v=$('bf-film'); if(v) try{ v.pause(); }catch(e){}
  }
  function fallbackScrub(video){
    window.addEventListener('scroll',()=>{
      if(!document.documentElement.classList.contains('bf-livre')) return;
      const el=$('bf-track'); if(!el) return;
      const r=el.getBoundingClientRect();
      const max=el.offsetHeight-innerHeight;
      const p=Math.max(0, Math.min(1, -r.top/Math.max(1,max)));
      try{ video.currentTime=p*FILM; }catch(e){}
    }, {passive:true});
  }

  function build(){
    wrapNav();
    const rail=$('bf-all-stations');
    if(rail && !rail.dataset.ready){
      rail.dataset.ready='1';
      LESSONS.forEach(l=>{
        const b=document.createElement('button');
        b.type='button';
        b.textContent=l.n+'. '+l.t;
        b.onclick=()=>bfLesson(l.n);
        rail.appendChild(b);
      });
    }
    const grid=$('bf-sim-grid');
    if(grid && !grid.dataset.ready){
      grid.dataset.ready='1';
      LESSONS.forEach(l=>{
        const b=document.createElement('button');
        b.type='button'; b.className='bf-scard';
        b.innerHTML='<img src="assets/img/scenes/'+l.n+'.webp" alt=""><span class="shade"></span><span class="lab"><i>Leçon '+l.n+'</i><b>'+l.t+'</b></span>';
        b.onclick=()=>{ if(typeof openSim==='function') openSim(l.n); };
        grid.appendChild(b);
      });
    }

    document.querySelectorAll('[data-bf-ar]').forEach(b=>{
      if(document.body.classList.contains('showAr')) b.classList.add('act');
    });
    /* hide original first-page flash once scripts are ready */
    if(!document.documentElement.classList.contains('bf-app') &&
       !document.documentElement.classList.contains('bf-livre') &&
       !document.documentElement.classList.contains('bf-sims')){
      bfHome();
    }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  window.addEventListener('load', wrapNav);
})();
