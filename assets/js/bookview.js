/* Standalone official-book viewer (pages 1–40, whole PDF). In-lesson book pages stay in شرح الدرس. */
const BOOKPAGES=[
  {n:1,src:'assets/book/front/p001.webp',lesson:null,cover:1},
  {n:0,src:'assets/book/front/blank.webp',lesson:null,blank:1},
  {n:2,src:'assets/book/front/p002.webp',lesson:null},
  {n:3,src:'assets/book/front/p003.webp',lesson:null},
  {n:4,src:'assets/book/front/p004.webp',lesson:null},
  {n:5,src:'assets/book/front/p005.webp',lesson:null},
  {n:6,src:'assets/book/front/p006.webp',lesson:null},
  {n:7,src:'assets/book/front/p007.webp',lesson:null},
  {n:8,src:'assets/book/front/p008.webp',lesson:null},
  {n:9,src:'assets/book/front/p009.webp',lesson:null},
  {n:10,src:'assets/book/front/p010.webp',lesson:null},
  {n:11,src:'assets/book/front/p011.webp',lesson:null},
  {n:12,src:'assets/book/front/p012.webp',lesson:null},
  {n:13,src:'assets/book/front/p013.webp',lesson:null},
  {n:14,src:'assets/book/front/p014.webp',lesson:null},
  {n:15,src:'assets/book/front/p015.webp',lesson:null},
  {n:16,src:'assets/book/l1/p016.webp',lesson:'l1'},
  {n:17,src:'assets/book/l1/p017.webp',lesson:'l1'},
  {n:18,src:'assets/book/l1/p018.webp',lesson:'l1'},
  {n:19,src:'assets/book/l2/p019.webp',lesson:'l2'},
  {n:20,src:'assets/book/l2/p020.webp',lesson:'l2'},
  {n:21,src:'assets/book/l3/p021.webp',lesson:'l3'},
  {n:22,src:'assets/book/l3/p022.webp',lesson:'l3'},
  {n:23,src:'assets/book/l4/p023.webp',lesson:'l4'},
  {n:24,src:'assets/book/l4/p024.webp',lesson:'l4'},
  {n:25,src:'assets/book/l5/p025.webp',lesson:'l5'},
  {n:26,src:'assets/book/l5/p026.webp',lesson:'l5'},
  {n:27,src:'assets/book/l6/p027.webp',lesson:'l6'},
  {n:28,src:'assets/book/l6/p028.webp',lesson:'l6'},
  {n:29,src:'assets/book/l7/p029.webp',lesson:'l7'},
  {n:30,src:'assets/book/l7/p030.webp',lesson:'l7'},
  {n:31,src:'assets/book/l8/p031.webp',lesson:'l8'},
  {n:32,src:'assets/book/l8/p032.webp',lesson:'l8'},
  {n:33,src:'assets/book/l9/p033.webp',lesson:'l9'},
  {n:34,src:'assets/book/l9/p034.webp',lesson:'l9'},
  {n:35,src:'assets/book/l10/p035.webp',lesson:'l10'},
  {n:36,src:'assets/book/l10/p036.webp',lesson:'l10'},
  {n:37,src:'assets/book/l11/p037.webp',lesson:'l11'},
  {n:38,src:'assets/book/l11/p038.webp',lesson:'l11'},
  {n:39,src:'assets/book/l12/p039.webp',lesson:'l12'},
  {n:40,src:'assets/book/front/p040.webp',lesson:null}];
let BV=0;
function bvPaint(){
  const img=document.querySelector('#page .bvimg img, #page .bookfull img');
  const no=document.querySelector('#page #bvno, #page .bvno');
  if(!img||!BOOKPAGES.length) return;
  const p=BOOKPAGES[Math.max(0,Math.min(BOOKPAGES.length-1,BV))];
  img.src=p.src;
  img.alt='صفحة الكتاب '+p.n;
  img.loading='lazy';
  img.decoding='async';
  if(no) no.textContent='ص '+p.n+'  ·  '+(BV+1)+' / '+BOOKPAGES.length;
  img.classList.remove('bvfade');
  void img.offsetWidth;
  img.classList.add('bvfade');
  img.style.transform='scale('+(window._bvZ||1)+')';
  img.style.transformOrigin='center center';
}
function bvZoom(d){
  window._bvZ=window._bvZ||1;
  if(d==='reset') window._bvZ=1;
  else window._bvZ=Math.max(1, Math.min(3.5, window._bvZ+(d==='in'?0.25:-0.25)));
  const img=document.querySelector('#page .bvimg img');
  if(img) img.style.transform='scale('+window._bvZ+')';
}
function bvGo(d){
  if(!BOOKPAGES.length) return;
  BV=Math.max(0,Math.min(BOOKPAGES.length-1,BV+d));
  bvPaint();
}
function bvBind(){
  const box=document.querySelector('#page .bookfull, #page .bview');
  if(!box||box._bvBound) return;
  box._bvBound=1;
  let x0=null;
  box.addEventListener('pointerdown',e=>{ if(e.target.closest && e.target.closest('.svzoom,button')) return; x0=e.clientX; }, {passive:true});
  box.addEventListener('pointerup',e=>{
    if(x0==null) return;
    const dx=e.clientX-x0; x0=null;
    if(Math.abs(dx)>50){ e.stopPropagation(); bvGo(dx>0? -1: 1); }
  });
}
(function(){
  const idx=P.findIndex(p=>p.k=='credits');
  const page={k:'bookview',h:`<div class="bview">
    <h2>📖 الكتاب الرسمي · متصفح الكتاب</h2>
    <p class="note">صفحات كتاب المقرر كاملةً (ص 1–40، من الغلاف إلى المراجع). هذه الصفحات نفسها تظهر داخل كل درس في «شرح الدرس». حرّك الصفحة بالأزرار أو بالسحب، واستعمل + و − للتكبير.</p>
    <div class="sv bookfull">
      <div class="svimg bvimg"><img alt="صفحة الكتاب" decoding="async"></div>
      <div class="svzoom bvzoom"><button type="button" onclick="bvZoom('in')" aria-label="تكبير">+</button><button type="button" onclick="bvZoom('out')" aria-label="تصغير">−</button><button type="button" onclick="bvZoom('reset')" aria-label="إعادة">1:1</button></div>
      <div class="svnav bvnav">
        <button type="button" onclick="bvGo(-1)" aria-label="الصفحة السابقة">› السابق</button>
        <span class="svc bvno" id="bvno"></span>
        <button type="button" onclick="bvGo(1)" aria-label="الصفحة التالية">التالي ‹</button>
      </div>
    </div>
  </div>`};
  if(idx>=0) P.splice(idx,0,page); else P.push(page);
  const _rb=render;
  render=function(){
    _rb();
    const p=P[cur];
    if(p&&p.k=='bookview'){ bvPaint(); bvBind(); }
  };
})();
// refresh home so arcade/book hooks paint on first load
if(typeof render==="function") render();
