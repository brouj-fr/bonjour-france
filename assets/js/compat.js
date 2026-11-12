/* ES2017-safe compat + low-memory / 3D detect + safe storage */
(function(){
  try{
    var t='__lv';
    localStorage.setItem(t,'1'); localStorage.removeItem(t);
  }catch(e){
    var m={};
    var mem={
      getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},
      setItem:function(k,v){m[k]=String(v);},
      removeItem:function(k){delete m[k];},
      clear:function(){m={};},
      key:function(i){return Object.keys(m)[i]||null;}
    };
    try{ Object.defineProperty(mem,'length',{get:function(){return Object.keys(m).length;}}); }catch(e2){}
    try{ Object.defineProperty(window,'localStorage',{value:mem,configurable:true}); }
    catch(e3){ window.localStorage=mem; }
  }
  if(!Array.prototype.flatMap){
    Array.prototype.flatMap=function(f){
      var o=[],i,x;
      for(i=0;i<this.length;i++){ x=f.call(this,this[i],i,this); if(Array.isArray(x)) o=o.concat(x); else o.push(x); }
      return o;
    };
  }
  try{
    new RegExp('\\p{Extended_Pictographic}','u');
  }catch(e){
    window.EMRE_SAFE=true;
  }
  function can3d(){
    try{
      if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      var mem=navigator.deviceMemory;
      if(typeof mem==='number' && mem<=4) return false;
      var el=document.createElement('div');
      el.style.transformStyle='preserve-3d';
      el.style.backfaceVisibility='hidden';
      if(el.style.transformStyle!=='preserve-3d') return false;
      var ua=navigator.userAgent||'';
      if(/Android/.test(ua) && /Chrome\/(?:[1-9]\d|1[01]\d)\./.test(ua)) return false;
      return true;
    }catch(e){ return false; }
  }
  window.USE3D=can3d();
  window.LOWMEM=(typeof navigator.deviceMemory==='number' && navigator.deviceMemory<=4) || !window.USE3D;
  window.setVH=function(){
    var h=(window.visualViewport && visualViewport.height) || window.innerHeight;
    document.documentElement.style.setProperty('--vh', h+'px');
    var w=window.innerWidth;
    document.body.classList.toggle('board-4k', w>=2800);
    document.body.classList.toggle('board-hd', w>=1600 && w<2800);
  };
})();
