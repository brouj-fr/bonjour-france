/* Dialogue step: the spoken line appears ON the picture as a speech bubble over the speaking character,
   and each line gets its own illustrated shot (from the teacher's lesson decks) with a gentle Ken Burns move.
   The written dialogue under the picture is untouched. No generation, no fetch. */
(function(){
  if(typeof L==='undefined'||!window.BF_SHOTS)return;
  var FX={2:[30,70],3:[20,50,80]};
  function stageOf(b){return b.closest('.stage');}
  function setup(stage,n){
    var sc=stage.querySelector('.cscene');if(!sc)return null;
    if(!sc._bfk){var k=document.createElement('div');k.className='bfk';k.innerHTML='<img alt="" draggable="false"><img alt="" draggable="false">';sc.appendChild(k);sc._bfk=k;sc._cur=0;
      (BF_SHOTS[n]||[]).forEach(function(s){var im=new Image();im.src=s;});}
    return sc;}
  function show(b){
    var n=+b.id.replace('bub','');var l=L.find(function(x){return x.n==n;});if(!l)return;
    var stage=stageOf(b),sc=setup(stage,n);if(!sc)return;
    var ln=document.querySelector('#lines'+n+' .line.on'),i=ln?+ln.dataset.i:0;
    var names=Object.keys(l.cast||{}),sp=(b.querySelector('b')||{}).textContent,wi=Math.max(0,names.indexOf(sp));
    var cnt=Math.max(2,names.length),xs=FX[cnt]||[25,50,75,90],x;
    var pool=BF_SHOTS[n]||[];
    if(i===0||!pool.length){ // establishing shot = the lesson scene, bubble over the real character position
      var pos=(typeof SCPOS!=='undefined'&&SCPOS[n])||xs;x=pos[wi]!=null?pos[wi]:xs[wi]||50;sc.classList.remove('alt');swap(sc,null);
    }else{
      x=xs[Math.min(wi,xs.length-1)];sc.classList.add('alt');swap(sc,pool[(i-1)%pool.length],x,i);
    }
    var W=stage.clientWidth,bw=b.offsetWidth;
    var left=Math.max(8,Math.min(W-bw-8,x/100*W-bw/2));
    b.style.setProperty('left',left+'px','important');
    b.style.setProperty('--tail',Math.max(24,Math.min(bw-24,x/100*W-left))+'px');
  }
  function swap(sc,src,x,i){var k=sc._bfk,imgs=k.children;
    if(!src){k.classList.remove('on');return;}
    var nxt=imgs[sc._cur?0:1],cur=imgs[sc._cur?1:0];sc._cur=sc._cur?0:1;
    nxt.style.transformOrigin=(x||50)+'% 45%';nxt.className=(i%2?'kbA':'kbB');nxt.src=src;
    nxt.style.opacity=1;cur.style.opacity=0;k.classList.add('on');
    void nxt.offsetWidth;}
  function hide(b){var stage=stageOf(b);if(!stage)return;var sc=stage.querySelector('.cscene');if(!sc||!sc._bfk)return;sc.classList.remove('alt');sc._bfk.classList.remove('on');}
  new MutationObserver(function(ms){
    for(var j=0;j<ms.length;j++){var t=ms[j].target;var b=t.nodeType===1?t.closest('.bubble'):(t.parentElement&&t.parentElement.closest('.bubble'));
      if(!b||!b.id||b.id.indexOf('bub')!==0)continue;
      if(b.classList.contains('show')){if(ms[j].type==='childList')show(b);}else hide(b);}
  }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
})();
