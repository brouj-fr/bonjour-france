/* Lesson scroll experience: restructures the existing lesson page (tabs) into one smooth scroll story.
   The original lesson HTML is kept intact (dialogue player, vocab cards + images, read-aloud, translation, games, quiz),
   only re-ordered and wrapped. Works from file:// (no fetch). */
(function(){
  if(typeof render!=='function')return;
  var ORDER=['exp','dlg','voc','ret','quiz','jeux'];
  var META={
    exp:['Explication','Comprendre la leçon','Regarde les diapositives et écoute. Touche un mot pour l’entendre.','شاهدوا الشرح واستمعوا. اضغطوا على أي كلمة لسماعها.'],
    dlg:['Dialogue','Écouter la scène','Appuie sur « Écouter » : chaque réplique s’allume pendant la lecture.','اضغطوا «استماع»: تضيء كل جملة أثناء قراءتها.'],
    voc:['Vocabulaire','Les mots en images','Touche une carte pour la retourner et entendre le mot.','اضغطوا على البطاقة لقلبها وسماع الكلمة.'],
    ret:['Je retiens','La règle simple','Les phrases à retenir. Écoute puis répète.','الجمل المهمة. استمعوا ثم كرّروا.'],
    quiz:['Quiz','Je vérifie','Choisis la bonne réponse.','اختاروا الإجابة الصحيحة.'],
    jeux:['Jeux','Je joue','Associe et retrouve les paires.','طابقوا واعثروا على الأزواج.']
  };
  var lenis=null,triggers=[];
  function kill(){
    triggers.forEach(function(t){try{t.kill()}catch(e){}});triggers=[];
    if(lenis){try{lenis.destroy()}catch(e){}lenis=null;}
    document.documentElement.classList.remove('bf-lscroll');
  }
  function words(t){return t.split(' ').map(function(w){return '<span class="w">'+w+'</span>'}).join(' ');}
  function letters(t){return Array.from(t).map(function(c){return c==' '?'<span>&nbsp;</span>':'<span>'+c+'</span>'}).join('');}
  function build(){
    var p=P[cur];if(!p||p.k!=='lesson')return;
    var pg=document.getElementById('page');if(!pg||pg.querySelector('.ls'))return;
    var l=L.find(function(x){return x.n==p.n});if(!l)return;
    var secs={};pg.querySelectorAll('section.tp').forEach(function(s){secs[s.dataset.t]=s;});
    var have=ORDER.filter(function(k){return secs[k]});
    var img=(typeof SCIMG!=='undefined'&&SCIMG[l.n])||'assets/img/cover.webp';
    var root=document.createElement('div');root.className='ls';
    var rail='<nav class="ls-rail" aria-label="Étapes">'+have.map(function(k,i){return '<button type="button" data-go="'+k+'"><i>'+(i+1)+'</i><span lang="fr" dir="ltr">'+META[k][0]+'</span></button>'}).join('')+
      '<button type="button" data-go="sim"><i>🎬</i><span lang="fr" dir="ltr">Simulation</span></button></nav>';
    var hero='<div class="ls-hero"><div class="num">'+l.n+'</div><div style="position:relative;z-index:1">'+
      '<div class="k" lang="fr" dir="ltr">Leçon '+l.n+' · '+esc(l.p)+'</div><h1 lang="fr" dir="ltr">'+letters(l.t)+'</h1>'+
      '<div class="ar2">'+esc(l.ar)+'</div>'+
      '<p class="intro" lang="fr" dir="ltr">'+have.length+' étapes courtes, puis la simulation. Défile pour avancer.</p>'+
      '<div class="ls-cta"><button type="button" class="ls-btn gold" data-go="'+have[0]+'">▶ Commencer · ابدأ</button>'+
      '<button type="button" class="ls-btn ghost" onclick="event.stopPropagation();openSim('+l.n+')">🎬 Simulation · المحاكاة</button></div></div>'+
      '<div class="ls-art"><img src="'+img+'" alt=""></div><div class="ls-scroll"><span lang="fr" dir="ltr">Défiler</span><i></i></div></div>';
    root.innerHTML=rail+hero;
    have.forEach(function(k,i){
      var m=META[k],sec=document.createElement('section');sec.className='ls-sec';sec.dataset.t=k;sec.id='ls-'+k;
      sec.innerHTML='<div class="ls-head"><div class="step">'+String(i+1).padStart(2,'0')+'</div><div><div class="lab" lang="fr" dir="ltr">Étape '+(i+1)+' · '+m[0]+'</div><h2 lang="fr" dir="ltr">'+words(m[1])+'</h2></div>'+
        '<p class="help" lang="fr" dir="ltr">'+m[2]+'<span class="arh" dir="rtl" lang="ar">'+m[3]+'</span></p></div>';
      var body=document.createElement('div');body.className='ls-body';
      var s=secs[k];s.classList.remove('hide');while(s.firstChild)body.appendChild(s.firstChild);s.remove();
      sec.appendChild(body);root.appendChild(sec);
    });
    var fin=document.createElement('section');fin.className='ls-final';fin.id='ls-sim';
    fin.innerHTML='<img class="ls-bg" src="'+img+'" alt=""><div><div class="lab" lang="fr" dir="ltr" style="letter-spacing:.2em;text-transform:uppercase;font-weight:700">Dernière étape</div>'+
      '<h2 lang="fr" dir="ltr">À toi de jouer !</h2><p lang="fr" dir="ltr">Entre dans la scène de la leçon '+l.n+' et parle avec les personnages.</p><p class="ar3">ادخلوا مشهد الدرس وتحدّثوا مع الشخصيات.</p>'+
      '<button type="button" class="ls-btn gold" onclick="event.stopPropagation();openSim('+l.n+')">🎬 Lancer la simulation · المحاكاة</button></div>';
    root.appendChild(fin);
    var old=pg.querySelectorAll('.lhero,.tabs');old.forEach(function(x){x.remove()});
    pg.insertBefore(root,pg.firstChild);
    document.documentElement.classList.add('bf-lscroll');
    root.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;e.stopPropagation();go(pg,b.dataset.go);});
    animate(pg,root);
    // mark progress like the old tabs did
    try{ have.forEach(function(k){var el=document.getElementById('ls-'+k);if(!el)return;
      if(window.IntersectionObserver){new IntersectionObserver(function(en,ob){en.forEach(function(x){if(x.isIntersecting){try{markDone(l.n,k)}catch(_){}ob.disconnect();}})},{root:pg,threshold:.25}).observe(el);} });
    }catch(e){}
  }
  function go(pg,k){var el=document.getElementById('ls-'+k);if(!el)return;var y=el.offsetTop-54;
    if(lenis)lenis.scrollTo(y,{duration:1.2});else pg.scrollTo({top:y,behavior:'smooth'});}
  function animate(pg,root){
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var G=window.gsap,ST=window.ScrollTrigger;
    var rail=root.querySelectorAll('.ls-rail button');
    function setRail(){var y=pg.scrollTop+pg.clientHeight*.4,on=null;root.querySelectorAll('.ls-sec,.ls-final').forEach(function(s){if(s.offsetTop<=y)on=s.id.replace('ls-','')});
      rail.forEach(function(b){b.classList.toggle('on',b.dataset.go===on)});}
    pg.addEventListener('scroll',setRail,{passive:true});
    if(!G||!ST||reduce)return;
    G.registerPlugin(ST);
    if(window.Lenis){try{
      lenis=new Lenis({wrapper:pg,content:root,smoothWheel:true,lerp:.11});
      lenis.on('scroll',ST.update);
      var raf=function(t){if(!lenis)return;lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
    }catch(e){lenis=null}}
    var sc={scroller:pg};
    function T(o){var t=ST.create(Object.assign({},sc,o));triggers.push(t);return t;}
    function tw(target,vars,st){var a=G.fromTo(target,vars[0],Object.assign({},vars[1],{scrollTrigger:Object.assign({},sc,st)}));if(a.scrollTrigger)triggers.push(a.scrollTrigger);return a;}
    // hero: letters rise in, art parallax, title drifts as we leave
    G.from(root.querySelectorAll('.ls-hero h1 span'),{yPercent:110,opacity:0,rotate:6,stagger:.045,duration:.9,ease:'power3.out',delay:.1});
    G.from(root.querySelectorAll('.ls-hero .k,.ls-hero .ar2,.ls-hero .intro,.ls-hero .ls-cta'),{y:24,opacity:0,stagger:.1,duration:.7,delay:.35,ease:'power2.out'});
    G.from(root.querySelector('.ls-art'),{scale:.88,opacity:0,rotate:-2,duration:1.1,ease:'power3.out',delay:.2});
    tw(root.querySelector('.ls-art img'),[{yPercent:-8},{yPercent:6,ease:'none'}],{trigger:root.querySelector('.ls-hero'),start:'top top',end:'bottom top',scrub:true});
    tw(root.querySelector('.ls-hero .num'),[{y:0},{y:-160,ease:'none'}],{trigger:root.querySelector('.ls-hero'),start:'top top',end:'bottom top',scrub:true});
    // sections
    root.querySelectorAll('.ls-sec').forEach(function(sec){
      var head=sec.querySelector('.ls-head'),body=sec.querySelector('.ls-body');
      tw(head.querySelector('.step'),[{xPercent:-40,opacity:0},{xPercent:0,opacity:.9,ease:'power3.out',duration:.8}],{trigger:sec,start:'top 80%'});
      tw(head.querySelectorAll('h2 .w'),[{yPercent:110},{yPercent:0,stagger:.06,ease:'power3.out',duration:.8}],{trigger:sec,start:'top 78%'});
      tw(head.querySelectorAll('.lab,.help'),[{y:18,opacity:0},{y:0,opacity:1,stagger:.1,duration:.6}],{trigger:sec,start:'top 76%'});
      var kids=sec.dataset.t==='voc'?body.querySelectorAll('.card'):sec.dataset.t==='ret'?body.querySelectorAll('.ret>*'):sec.dataset.t==='dlg'?body.querySelectorAll('.stage,.line,.ctrl'):body.children;
      if(kids.length)tw(kids,[{y:50,opacity:0,scale:.97},{y:0,opacity:1,scale:1,stagger:Math.min(.08,.9/kids.length),duration:.8,ease:'power3.out'}],{trigger:body,start:'top 85%'});
    });
    var fin=root.querySelector('.ls-final');
    tw(fin.querySelector('.ls-bg'),[{yPercent:-12},{yPercent:0,ease:'none'}],{trigger:fin,start:'top bottom',end:'bottom top',scrub:true});
    tw(fin,[{clipPath:'inset(12% 8% 12% 8% round 30px)'},{clipPath:'inset(0% 0% 0% 0% round 30px)',ease:'none'}],{trigger:fin,start:'top 95%',end:'top 35%',scrub:true});
    tw(fin.querySelectorAll('h2,p,.ls-btn,.lab'),[{y:30,opacity:0},{y:0,opacity:1,stagger:.1,duration:.7}],{trigger:fin,start:'top 60%'});
    ST.refresh();
  }
  var _rL=render;
  render=function(){kill();_rL.apply(this,arguments);try{build()}catch(e){console.warn('lesson-scroll',e);kill();}};
  window.bfLessonScroll={build:build,kill:kill};
})();
