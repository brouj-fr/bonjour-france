/* ===== Salle de jeux · 10 ألعاب (محتوى الكتاب فقط) ===== */
const GAMES=[
 ['match','🔗','Associe','صِل الصورة بالكلمة','انقر صورة ثم انقر كلمتها الفرنسية.'],
 ['memo','🧠','Memory','لعبة الذاكرة','اقلب بطاقتين: الصورة وكلمتها. اعثر على كل الأزواج.'],
 ['maze','🧭','Labyrinthe','المتاهة','اقرأ السؤال، ثم حرّك ✈️ بالأسهم حتى الجواب الصحيح.'],
 ['qcm','⭐','Quiz','اختيار من متعدد','اختر الجواب الصحيح لكل سؤال.'],
 ['shoot','🎯','Attrape-mots','لعبة الالتقاط','انقر الفقاعة التي فيها الكلمة الصحيحة قبل أن تطير!'],
 ['order','🧩','Remets en ordre','رتّب الكلمات','انقر الكلمات بالترتيب الصحيح لتكوّن الجملة.'],
 ['wheel','🎡','La roue','عجلة الأسئلة','أدر العجلة، وأجب على السؤال الذي تختاره.'],
 ['puzzle','🖼️','Puzzle','بازل الصورة','انقر قطعتين لتبديلهما حتى تكتمل صورة الدرس.'],
 ['letters','✏️','Lettres','كوّن الكلمة','انقر الحروف بالترتيب لتكتب الكلمة الفرنسية.'],
 ['seq','📋','Le dialogue','رتّب الحوار','انقر جمل الحوار حسب ترتيبها في الدرس.']];
let ARC=JSON.parse(localStorage.lvArc||'{}'),AL=+(localStorage.lvArcL||3),G=null;
/* --- sons (Web Audio, sans fichiers) --- */
let AC=null;function snd(t){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const seq={ok:[[660,.08],[880,.08],[1175,.14]],no:[[220,.12],[180,.18]],tap:[[520,.05]],win:[[523,.12],[659,.12],[784,.12],[1047,.3]],spin:[[400,.03],[500,.03]]}[t]||[];let at=AC.currentTime;
 seq.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=t=='no'?'square':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,at);g.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(g).connect(AC.destination);o.start(at);o.stop(at+d+.02);at+=d;});}catch(e){}}
const AL_OK=L.filter(l=>l.n<=12&&(l.voc||[]).length>=6);
const arL=()=>L.find(l=>l.n==AL)||L[2];
const vocP=l=>(l.voc||[]).filter(v=>!/^\d+$/.test(v[2]));           /* vocabulaire illustré */
function gTop(g){return `<div class="gtop"><button class="gback" onclick="arcHome()">↩ الألعاب</button><b>${g[1]} <span lang="fr" dir="ltr">${g[2]}</span> · ${g[3]}</b><span class="gsc">✅ <i id="gok">0</i> / <i id="gmax">0</i></span></div><div class="ghow">📌 ${g[4]}</div>`;}
function gSet(ok,max){G.ok=ok;if(max!=null)G.max=max;const a=$('#gok'),b=$('#gmax');if(a)a.textContent=G.ok;if(b)b.textContent=G.max;}
function good(el){snd('ok');el&&el.classList.add('good');gSet(G.ok+1);}
function bad(el){snd('no');G.err=(G.err||0)+1;if(el){el.classList.add('bad');setTimeout(()=>el.classList.remove('bad'),650);}}
function gEnd(){const id=G.id,s=Math.max(0,G.ok),m=G.max;const prev=ARC[id];if(!prev||s/m>=prev.s/prev.m)ARC[id]={s,m,l:AL};localStorage.lvArc=JSON.stringify(ARC);snd('win');star(s==m?3:1);
 const pc=Math.round(100*s/m);const all=GAMES.every(g=>ARC[g[0]]);
 $('#gbox').innerHTML=`<div class="gend"><div class="gico">${pc>=80?'🏆':pc>=50?'🎉':'💪'}</div><h3 lang="fr" dir="ltr">${pc>=80?'Excellent !':pc>=50?'Bravo !':'Continue !'}</h3><div class="big2">${s} / ${m}</div><p>${pc>=80?'ممتاز!':pc>=50?'أحسنت!':'حاول مرة ثانية!'}</p>
 <div class="hbtn"><button class="big" onclick="arcPlay('${id}')">🔁 مرة أخرى</button><button class="big alt" onclick="arcHome()">↩ كل الألعاب</button>${all?`<button class="big" onclick="arcCert()">🏆 الشهادة</button>`:''}</div></div>`;}
function arcHome(){G=null;clearInterval(window._shT);const done=GAMES.filter(g=>ARC[g[0]]).length;
 const tot=GAMES.reduce((a,g)=>a+(ARC[g[0]]?ARC[g[0]].s:0),0),mx=GAMES.reduce((a,g)=>a+(ARC[g[0]]?ARC[g[0]].m:0),0);
 $('#gbox').innerHTML=`<div class="apick"><label>📚 اختر الدرس: <select onchange="AL=+this.value;localStorage.lvArcL=AL;arcHome()">${AL_OK.map(l=>`<option value="${l.n}" ${l.n==AL?'selected':''}>Leçon ${l.n} · ${esc(l.t)}</option>`).join('')}</select></label>
 <div class="atot">🎮 <b>${done}/10</b> ألعاب · المجموع <b>${tot}/${mx||0}</b> ${done==10?`<button class="big" onclick="arcCert()">🏆 شهادة الإنجاز</button>`:''}</div></div>
 <div class="agrid">${GAMES.map((g,i)=>`<button class="acard${ARC[g[0]]?' done':''}" onclick="arcPlay('${g[0]}')"><i>${i+1}</i><span class="aic">${g[1]}</span><b lang="fr" dir="ltr">${g[2]}</b><small>${g[3]}</small>${ARC[g[0]]?`<em>✅ ${ARC[g[0]].s}/${ARC[g[0]].m}</em>`:'<em class="nw">→ العب</em>'}</button>`).join('')}</div>`;}
function arcPlay(id){clearInterval(window._shT);const g=GAMES.find(x=>x[0]==id),l=arL();G={id,ok:0,max:0,l};snd('tap');
 $('#gbox').innerHTML=gTop(g)+`<div class="gbody" id="gb"></div>`;AG[id](l,$('#gb'));gSet(G.ok,G.max);}
const AG={};
/* 1. Associe image ↔ mot */
AG.match=(l,b)=>{const v=shuffle(vocP(l)).slice(0,6);G.max=v.length;let selI=null;
 b.innerHTML=`<div class="m2"><div class="mcol">${v.map((x,i)=>`<button class="pic" data-k="${i}">${icon(x[0],x[2])}<small>${esc(x[1])}</small></button>`).join('')}</div><div class="mcol">${shuffle(v.map((x,i)=>[x,i])).map(([x,i])=>`<button class="wd" data-k="${i}" lang="fr" dir="ltr">${esc(x[0])}</button>`).join('')}</div></div>`;
 b.onclick=e=>{const p=e.target.closest('.pic'),w=e.target.closest('.wd');
  if(p&&!p.classList.contains('good')){b.querySelectorAll('.pic.sel').forEach(x=>x.classList.remove('sel'));p.classList.add('sel');selI=p;snd('tap');}
  if(w&&!w.classList.contains('good')){if(!selI){toast('اختر صورة أولًا');return;}if(w.dataset.k==selI.dataset.k){good(w);selI.classList.remove('sel');selI.classList.add('good');say(w.textContent);selI=null;if(G.ok==G.max)setTimeout(gEnd,900);}else bad(w);}};};
/* 2. Memory */
AG.memo=(l,b)=>{const v=shuffle(vocP(l)).slice(0,6);G.max=v.length;let tries=0;
 const c=shuffle(v.flatMap((x,i)=>[{k:i,h:icon(x[0],x[2])},{k:i,h:`<span lang="fr" dir="ltr">${esc(x[0])}</span>`,fr:x[0]}]));
 b.innerHTML=`<div class="mgrid">${c.map(x=>`<button class="mm" data-k="${x.k}" ${x.fr?`data-fr="${esc(x.fr)}"`:''}><span class="mb">?</span><span class="mf">${x.h}</span></button>`).join('')}</div>`;
 b.onclick=e=>{const m=e.target.closest('.mm');if(!m||m.classList.contains('up')||m.classList.contains('good'))return;const up=b.querySelectorAll('.mm.up');if(up.length>=2)return;m.classList.add('up');snd('tap');if(m.dataset.fr)say(m.dataset.fr);
  const u=b.querySelectorAll('.mm.up');if(u.length==2){tries++;if(u[0].dataset.k==u[1].dataset.k){setTimeout(()=>{u.forEach(x=>{x.classList.remove('up');x.classList.add('good')});good();if(G.ok==G.max)setTimeout(gEnd,700);},350);}else setTimeout(()=>{snd('no');u.forEach(x=>x.classList.remove('up'))},900);}};};
/* 3. Labyrinthe : 3 sorties = 3 réponses */
const MAZE=["#########","#S......#","#.##.##.#","#.#...#.#","#.#.#.#.#","#...#...#","##.###.##","#A.....B#","####C####"];
AG.maze=(l,b)=>{const Q=shuffle((l.quiz||[]).filter(q=>q[2].length==3));const v=vocP(l);
 if(Q.length<3&&v.length>=3)shuffle(v).slice(0,3-Q.length).forEach(x=>{const d=shuffle(v.filter(y=>y!=x)).slice(0,2),o=shuffle([x,...d]);Q.push([x[1],'',o.map(y=>y[0]),o.indexOf(x),1]);});
 G.max=Math.min(3,Q.length);let qi=0,pos,lock=false;
 const draw=()=>{const q=Q[qi];b.innerHTML=`<div class="mzq">${q[4]?`<div class="arq">${esc(q[0])} = ?</div>`:F(q[0],q[1],'q')}</div><div class="mzw"><div class="mz">${MAZE.map((r,y)=>[...r].map((c,x)=>{const k='ABC'.indexOf(c);return `<div class="c ${c=='#'?'w':''} ${k>=0?'ex':''}" data-x="${x}" data-y="${y}">${k>=0?`<span lang="fr" dir="ltr">${esc(q[2][k])}</span>`:''}${pos[0]==x&&pos[1]==y?'<b class="pl">✈️</b>':''}</div>`;}).join('')).join('')}</div>
  <div class="pad"><button onclick="mzMove(0,-1)">↑</button><div><button onclick="mzMove(1,0)">→</button><button onclick="mzMove(0,1)">↓</button><button onclick="mzMove(-1,0)">←</button></div></div></div>`;};
 window.mzMove=(dx,dy)=>{if(lock||!b.isConnected||!G||G.id!='maze')return;const nx=pos[0]+dx,ny=pos[1]+dy,c=(MAZE[ny]||'')[nx];if(!c||c=='#'){snd('no');return;}pos=[nx,ny];snd('tap');const k='ABC'.indexOf(c);
  if(k>=0){const q=Q[qi];lock=true;if(k!=q[3]){bad();toast('✗ حاول مرة أخرى · Essaie encore !');draw();setTimeout(()=>{lock=false;pos=[1,1];if(b.isConnected)draw();},900);return;}good();say(q[2][k]);qi++;if(qi>=G.max){return setTimeout(()=>{if(b.isConnected)gEnd();},900);}setTimeout(()=>{lock=false;pos=[1,1];if(b.isConnected)draw();},700);}draw();};
 
 pos=[1,1];draw();};
document.addEventListener('keydown',e=>{if(G&&G.id=='maze'&&/^Arrow/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(m&&window.mzMove&&document.querySelector('.mz'))mzMove(...m);}},true);
/* 4. QCM */
function qList(l){const Q=(l.quiz||[]).map(q=>({q:q[0],ar:q[1],o:q[2],a:q[3]}));const v=vocP(l);
 shuffle(v).slice(0,Math.max(0,6-Q.length)).forEach(x=>{const d=shuffle(v.filter(y=>y!=x)).slice(0,2),o=shuffle([x,...d]);Q.push({q:x[0],ar:'ما معنى الكلمة؟',o:o.map(y=>y[1]),a:o.indexOf(x),oar:1});});return shuffle(Q);}
function askQ(b,q,next){b.innerHTML=`<div class="gq">${F(q.q,q.ar,'q')}</div><div class="gopts">${q.o.map((o,i)=>`<button data-i="${i}" ${q.oar?'':'lang="fr" dir="ltr"'}>${esc(o)}</button>`).join('')}</div>`;
 b.querySelector('.gopts').onclick=e=>{const x=e.target.closest('button');if(!x||x.parentNode.dataset.d)return;x.parentNode.dataset.d=1;const ok=+x.dataset.i==q.a;if(ok)good(x);else{bad(x);x.parentNode.children[q.a].classList.add('good');}setTimeout(next,ok?900:1600);};}
AG.qcm=(l,b)=>{const Q=qList(l);G.max=Q.length;let i=0;const nx=()=>i<Q.length?askQ(b,Q[i++],nx):gEnd();nx();};
/* 5. Attrape-mots */
AG.shoot=(l,b)=>{const v=vocP(l);const R=shuffle(v).slice(0,6);G.max=R.length;let r=0;
 const round=()=>{clearInterval(window._shT);if(r>=R.length)return gEnd();const t=R[r];const opts=shuffle([t,...shuffle(v.filter(x=>x!=t)).slice(0,3)]);let left=8;
  b.innerHTML=`<div class="shq">🎯 <b>${esc(t[1])}</b> <span class="tm" id="shtm">⏱ ${left}</span></div><div class="sky">${opts.map((o,i)=>`<button class="bub" style="left:${8+i*23}%;animation-delay:${-i*1.3}s" data-ok="${o==t?1:0}" lang="fr" dir="ltr">${esc(o[0])}</button>`).join('')}</div>`;
  b.querySelector('.sky').onclick=e=>{const x=e.target.closest('.bub');if(!x)return;if(x.dataset.ok==1){if(b.dataset.lk==r)return;b.dataset.lk=r;clearInterval(window._shT);good(x);x.classList.add('pop2');say(t[0]);r++;setTimeout(()=>{if(b.isConnected)round();},800);}else{bad(x);}};
  window._shT=setInterval(()=>{left--;const e=$('#shtm');if(e)e.textContent='⏱ '+left;if(left<=0){snd('no');toast('⏱ الجواب: '+t[0]);r++;round();}},1000);};round();};
/* 6. Remets en ordre */
AG.order=(l,b)=>{const S=[...new Set([...(l.build||[]),...(l.ret||[]).map(x=>x[0]).filter(s=>!/[\/…]/.test(s)&&s.split(' ').length<=7)])].slice(0,4);G.max=S.length;let i=0;
 const nx=()=>{if(i>=S.length)return gEnd();const s=S[i],w=s.split(' ');b.innerHTML=`<div class="oslot" lang="fr" dir="ltr"></div><div class="opool" lang="fr" dir="ltr">${shuffle(w.map((x,k)=>[x,k])).map(([x,k])=>`<button data-k="${k}">${esc(x)}</button>`).join('')}</div><p class="note">${esc(((l.ret||[]).find(r=>r[0]==s)||[])[1]||'')}</p>`;
  let n=0,err=0;b.querySelector('.opool').onclick=e=>{const x=e.target.closest('button');if(!x)return;if(w[+x.dataset.k]==w[n]){snd('tap');b.querySelector('.oslot').appendChild(x);x.disabled=true;n++;if(n==w.length){if(!err)good();else{snd('ok');}say(s);i++;setTimeout(nx,1100);}}else{err=1;bad(x);}};};nx();};
/* 7. La roue */
AG.wheel=(l,b)=>{const Q=qList(l).slice(0,6);G.max=Q.length;const cols=['#1f4ea3','#b88a2e','#c8283c','#2f6b55','#6d5a7e','#c96f93'];let rot=0,used=[];
 const n=Q.length,seg=360/n;
 const svg=`<svg viewBox="-110 -110 220 220" class="wh" id="whl">${Q.map((q,i)=>{const a0=(i*seg-90)*Math.PI/180,a1=((i+1)*seg-90)*Math.PI/180,am=((i+.5)*seg-90)*Math.PI/180;return `<path d="M0 0 L${100*Math.cos(a0)} ${100*Math.sin(a0)} A100 100 0 0 1 ${100*Math.cos(a1)} ${100*Math.sin(a1)}Z" fill="${cols[i%6]}" stroke="#fff" stroke-width="3"/><text x="${66*Math.cos(am)}" y="${66*Math.sin(am)+9}" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">${i+1}</text>`;}).join('')}<circle r="16" fill="#13284a" stroke="#e7cf93" stroke-width="4"/></svg>`;
 const home=()=>{b.innerHTML=`<div class="whw"><div class="ptr">↓</div><div class="whr" style="transform:rotate(${rot}deg)">${svg}</div></div><div style="text-align:center"><button class="big" id="spin">🎡 أدر العجلة</button></div><div id="wq"></div>`;
  $('#spin').onclick=()=>{const free=Q.map((_,i)=>i).filter(i=>!used.includes(i));const k=free[Math.random()*free.length|0];used.push(k);
   rot+=1440+(360-((k+.5)*seg))-(rot%360);const w=b.querySelector('.whr');w.style.transform=`rotate(${rot}deg)`;$('#spin').disabled=true;let t=0;const ti=setInterval(()=>{snd('spin');if(++t>14)clearInterval(ti)},150);
   setTimeout(()=>{askQ($('#wq'),Q[k],()=>used.length>=n?gEnd():home());$('#wq').scrollIntoView({behavior:'smooth',block:'nearest'});},2600);};};home();};
/* 8. Puzzle image */
AG.puzzle=(l,b)=>{const N=3;let t=shuffle([...Array(9).keys()]);while(t.every((x,i)=>x==i))t=shuffle(t);G.max=1;let sel=null,moves=0;
 const draw=()=>{b.innerHTML=`<div class="pz">${t.map((p,i)=>`<button class="pt${sel===i?' sel':''}" data-i="${i}" style="background-image:url(${SCIMG[l.n]});background-position:${(p%N)*50}% ${Math.floor(p/N)*50}%"></button>`).join('')}</div><p class="note" style="text-align:center">الحركات: ${moves} · <button class="gback" onclick="this.closest('.gbody').querySelector('.pzref').classList.toggle('hide')">👀 الصورة الأصلية</button></p><img class="pzref hide" src="${SCIMG[l.n]}" alt="">`;};
 b.onclick=e=>{const x=e.target.closest('.pt');if(!x)return;const i=+x.dataset.i;if(sel===null){sel=i;snd('tap');}else{[t[sel],t[i]]=[t[i],t[sel]];sel=null;moves++;snd('tap');if(t.every((x,i)=>x==i)){draw();G.ok=moves<=12?1:1;gSet(1);snd('ok');b.querySelector('.pz').classList.add('solved');return setTimeout(gEnd,1200);}}draw();};draw();};
/* 9. Lettres */
AG.letters=(l,b)=>{const W=shuffle(vocP(l).map(v=>[v[0].replace(/^(un |une |le |la |les |l'|des |de l')/i,''),v[1],v[0],v[2]]).filter(v=>/^[a-zàâçéèêëîïôûùüÿœ-]{3,9}$/i.test(v[0]))).slice(0,5);G.max=W.length;let i=0;
 const nx=()=>{if(i>=W.length)return gEnd();const w=W[i],ch=[...w[0]];let n=0,err=0;
  b.innerHTML=`<div class="lw">${icon(w[2],w[3])}<div class="arq">${esc(w[1])}</div></div><div class="lslots" lang="fr" dir="ltr">${ch.map(()=>'<span>_</span>').join('')}</div><div class="lpool" lang="fr" dir="ltr">${shuffle(ch.map((c,k)=>[c,k])).map(([c])=>`<button>${esc(c)}</button>`).join('')}</div>`;
  const used=[];b.querySelector('.lslots').onclick=e=>{const sp=e.target.closest('span.f');if(!sp||n>=ch.length)return;const S=[...b.querySelectorAll('.lslots span')],k=S.indexOf(sp);while(n>k){n--;S[n].textContent='_';S[n].classList.remove('f');const u=used.pop();u.disabled=false;u.style.visibility='';}snd('tap');};
  b.querySelector('.lpool').onclick=e=>{const x=e.target.closest('button');if(!x||x.disabled||n>=ch.length)return;if(x.textContent==ch[n]){snd('tap');b.querySelectorAll('.lslots span')[n].textContent=ch[n];b.querySelectorAll('.lslots span')[n].classList.add('f');x.disabled=true;x.style.visibility='hidden';used.push(x);n++;if(n==ch.length){if(!err)good();else snd('ok');say(w[2]);i++;setTimeout(nx,1100);}}else{err=1;bad(x);}};};nx();};
/* 10. Ordre du dialogue */
AG.seq=(l,b)=>{const D=(l.dlg||[]).slice(0,6);G.max=D.length;let n=0;
 b.innerHTML=`<div class="sqdone"></div><div class="sqpool">${shuffle(D.map((d,k)=>[d,k])).map(([d,k])=>`<button data-k="${k}"><b>${esc(d[0])}</b><span lang="fr" dir="ltr">${esc(d[1])}</span></button>`).join('')}</div>`;
 b.querySelector('.sqpool').onclick=e=>{const x=e.target.closest('button');if(!x)return;if(+x.dataset.k==n){good();x.insertAdjacentHTML('afterbegin',`<i>${n+1}</i>`);b.querySelector('.sqdone').appendChild(x);say(D[n][1],null,{g:spkG(D[n][0])});n++;if(n==D.length)setTimeout(gEnd,1300);}else{bad(x);}};};
/* Certificat */
function arcCert(){const tot=GAMES.reduce((a,g)=>a+ARC[g[0]].s,0),mx=GAMES.reduce((a,g)=>a+ARC[g[0]].m,0);const nm=localStorage.lvName||'';snd('win');
 $('#gbox').innerHTML=`<div class="cert" id="cert"><div class="tric"><i></i><i></i><i></i></div><div class="gico">🏆</div><h2 lang="fr" dir="ltr">Certificat de réussite</h2><p class="sub2">شهادة إنجاز</p>
 <p>تُمنح هذه الشهادة إلى</p><input id="cnm" placeholder="اكتب اسمك هنا" value="${esc(nm)}" oninput="localStorage.lvName=this.value"><p lang="fr" dir="ltr">pour avoir terminé les 10 jeux de <b>Bonjour La France !</b></p>
 <div class="big2">${tot} / ${mx}</div><div class="cgrid">${GAMES.map(g=>`<span>${g[1]} ${g[2]} <b>${ARC[g[0]].s}/${ARC[g[0]].m}</b></span>`).join('')}</div><p class="note" dir="ltr">${new Date().toLocaleDateString('fr-FR')}</p></div>
 <div class="hbtn noprint"><button class="big" onclick="window.print()">🖨️ اطبع الشهادة</button><button class="big alt" onclick="arcHome()">↩ الألعاب</button><button class="big alt" onclick="if(confirm('إعادة كل الألعاب؟')){ARC={};localStorage.lvArc='{}';arcHome()}">♻️ ابدأ من جديد</button></div>`;}
/* page + accès */
P.splice(P.findIndex(p=>p.k=='credits'),0,{k:'arcade',h:`<h2>🎮 Salle de jeux · صالة الألعاب</h2><p class="note">عشر ألعاب من كلمات وجمل الدرس نفسه. اختر الدرس، العب كل لعبة، واجمع النقاط حتى تحصل على الشهادة 🏆</p><div id="gbox"></div>`});
const _r3=render;render=function(){_r3();const p=P[cur];if(p.k=='arcade'&&!$('#gbox').innerHTML)arcHome();
 const h=document.querySelector('.home2');if(h&&!h.querySelector('.arcbtn')){const s=document.createElement('section');s.className='arcbtn';s.innerHTML=`<div class="strip"><span>🎮</span><h2>صالة الألعاب</h2><small>10 ألعاب · نقاط · شهادة</small></div><button class="arcgo" onclick="goK('arcade')">${GAMES.map(g=>`<span>${g[1]}</span>`).join('')}<b>العب الآن →</b></button>`;const f=h.querySelector('.finale');f?h.insertBefore(s,f):h.appendChild(s);}};
