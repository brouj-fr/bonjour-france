/* Explication step: the book page itself is the player. Every printed line on the page is an invisible hotspot;
   tapping one plays its existing recording (same audio map as before) and flashes a soft highlight.
   Replaces the old row of sentence chips. Works from file:// (no fetch). */
(function(){
  if(typeof SLIDEDATA==='undefined'||!window.BOOKHOT)return;
  var HINT='Touchez une phrase sur la page pour l’écouter.';
  var cache={};
  function lines(page){
    if(cache[page])return cache[page];
    var L=(BOOKHOT[page]||[]).filter(function(r){return window.bfPieces&&window.bfPieces(r[4]).length>0;});
    return cache[page]=L;}
  function hit(L,fx,fy){var best=null,ba=1e9,pad=5;
    L.forEach(function(r){var x=fx*1000,y=fy*1000;
      if(x>=r[0]-pad&&x<=r[0]+r[2]+pad&&y>=r[1]-pad&&y<=r[1]+r[3]+pad){var a=r[2]*r[3];if(a<ba){ba=a;best=r;}}});
    return best;}
  function pageOf(v){var S=SLIDEDATA[v.dataset.n];return S&&S[+v.dataset.i||0]?S[+v.dataset.i||0].p:0;}
  function layer(box){var inner=box.querySelector('.svinner')||box;inner.style.position='relative';
    var h=inner.querySelector('.bfhl');if(!h){h=document.createElement('div');h.className='bfhl';inner.appendChild(h);}return h;}
  function show(box,img,r,cls){var h=layer(box);
    h.style.left=(img.offsetLeft+r[0]/1000*img.offsetWidth-3)+'px';h.style.top=(img.offsetTop+r[1]/1000*img.offsetHeight-2)+'px';
    h.style.width=(r[2]/1000*img.offsetWidth+6)+'px';h.style.height=(r[3]/1000*img.offsetHeight+4)+'px';h.className='bfhl on '+(cls||'');}
  function off(box){var h=box.querySelector('.bfhl');if(h)h.className='bfhl';}
  function frac(box,e){var img=box.querySelector('img');if(!img)return null;var b=img.getBoundingClientRect();
    if(!b.width)return null;var fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height;
    return (fx<0||fx>1||fy<0||fy>1)?null:{fx:fx,fy:fy,img:img};}
  function bind(v,box){
    if(box._bfh)return;box._bfh=1;var x0=0,y0=0,t0=0;
    box.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;t0=Date.now();},true);
    box.addEventListener('pointerup',function(e){
      if(e.target.closest&&e.target.closest('.svzoom'))return;
      if(Math.hypot(e.clientX-x0,e.clientY-y0)>9||Date.now()-t0>900)return;
      var f=frac(box,e);if(!f)return;var r=hit(lines(pageOf(v)),f.fx,f.fy);if(!r)return;
      show(box,f.img,r,'play');
      try{if(typeof unlockAudio==='function')unlockAudio();window.stopSay();}catch(_){}
      window.sayLines([r[4]],function(){setTimeout(function(){off(box);},250);});
    },true);
    box.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||e.buttons)return;
      var f=frac(box,e),r=f&&hit(lines(pageOf(v)),f.fx,f.fy);
      box.style.cursor=r?'pointer':'';
      var h=box.querySelector('.bfhl');if(h&&h.classList.contains('play'))return;
      if(r)show(box,f.img,r,'hov');else off(box);},true);
    box.addEventListener('pointerleave',function(){var h=box.querySelector('.bfhl');if(h&&!h.classList.contains('play'))off(box);});
  }
  var prev=window.svPaint;
  window.svPaint=function(v){
    var r=prev&&prev.apply(this,arguments);
    try{var box=v.querySelector('.svimg'),t=v.querySelector('.svtxt');
      if(box){bind(v,box);off(box);}
      if(t){t.innerHTML=lines(pageOf(v)).length?'<span class="bfhint" lang="fr" dir="ltr">'+HINT+'</span>':'';}
    }catch(_){}
    return r;};
})();
