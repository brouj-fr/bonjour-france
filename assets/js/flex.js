(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=s=>E(s).replace(/([A-Za-zÀ-ÿŒœ'’][A-Za-zÀ-ÿŒœ'’ .,:!?-]*[A-Za-zÀ-ÿŒœ.!?])/g,'<span class="lat" dir="ltr">$1</span>');
const P=t=>String(t||'').split(/\n+/).filter(x=>x.trim()).map(x=>'<p>'+T(x)+'</p>').join('');
const img=(n,sq)=>`<span class="ph${sq?' sq':''}"><img src="assets/flex-img/${E(n)}.webp" alt="" loading="lazy" onerror="this.remove()"></span>`;
const pick=(o,ks)=>{for(const k of ks)if(o&&o[k]!=null&&o[k]!=='')return o[k];};
const G=[['cases','قضايا المحققين','#1f2a44'],['facts','حقائق غريبة عن فرنسا','#7a2949'],['diy','اصنع بيدك','#b5523b'],['puzzles','تحدي العقول','#2f6b4f'],['stories','مكتبة القصص','#6b4429']];
let el;
function shell(title,body,back){el.innerHTML=`<div class="fbar"><b>${T(title)}</b>${back?`<button onclick="${back}">رجوع</button>`:''}<button onclick="flexClose()">العودة للكتاب</button></div><div class="wrap">${body}</div>`;el.scrollTop=0;}
function tl(t){t=(t||FLEX.deftl).map(x=>Array.isArray(x)?x:[x.min,x.title,x.desc]);return `<h3>خطة الحصة (45 دقيقة)</h3><div class="tl">${t.map(x=>`<div><span class="m">${E(x[0])} د</span> · <b>${T(x[1])}</b><br><small>${T(x[2]||'')}</small></div>`).join('')}</div>`;}
function goal(g){return g?`<div class="box"><b>هدف الحصة: </b>${T(g)}</div>`:'';}
window.flexOpen=function(){if(!el){el=document.createElement('div');el.id='flex';document.body.appendChild(el);}el.classList.remove('hide');home();};
window.flexClose=function(){el&&el.classList.add('hide');};
function home(){let h='<h2>حصص Flex</h2><div class="box">ثلاثون حصة ممتعة مدة كل منها 45 دقيقة: قضايا بوليسية، حقائق غريبة، أعمال يدوية، ألغاز، وقصص بنهايات غير متوقعة.</div>';
 G.forEach(([k,n,c])=>{const L=FLEX[k]||[];h+=`<div class="grp" style="background:${c}">${n} <small>(${L.length})</small></div>`;
  h+=L.length?`<div class="grid">${L.map((s,i)=>`<button class="tile" onclick="flexS('${k}',${i})">${img(s.img)}<div class="tt">${T(pick(s,['title','name'])||(n+' '+(i+1)))}</div><div class="ts">${T(pick(s,['subtitle','goal','summary'])||(k=='stories'?s.stories.length+' قصص':''))}</div></button>`).join('')}</div>`:'<div class="box">قريبًا</div>';});
 shell('حصص Flex',h);}
window.flexHome=home;
window.flexS=function(k,i){const s=FLEX[k][i];({cases:caseV,stories:storyV,facts:factV,diy:diyV,puzzles:puzV})[k](s,i);};
function caseV(c){let h=`<h2>${T(c.title)}</h2><div>${T(c.subtitle||'')}</div>${img(c.img)}${goal(c.goal||c.mission)}${tl(c.timeline)}${c.roles?`<div class="box">${T(c.roles)}</div>`:''}`;
 if(c.facts)h+=`<div class="box">${c.facts.map(f=>`<b>${T(f[0])}: </b>${T(f[1])}`).join('<br>')}</div>`;
 h+='<h3>القصة</h3>'+(c.story||[]).map(s=>`<div class="box story"><b>${T(s[0])}</b>${(s[1]||[]).map(p=>'<p>'+T(p)+'</p>').join('')}</div>`).join('');
 h+='<h3>المشتبه بهم</h3><div class="sus">'+(c.suspects||[]).map((s,j)=>`<div class="clue">${img(c.img+'_suspect'+(j+1),1)}<div class="bd"><b class="lat" dir="ltr">${E(s.name)}</b><br><b>${T(s.role)}</b><br>${T(s.who)}<br><i>${T(s.says)}</i><br><small>سبب الشك: ${T(s.why)}</small></div></div>`).join('')+'</div>';
 h+='<h3>الأدلة (اضغط على البطاقة لكشفها)</h3><div class="clues">'+(c.clues||[]).map((d,j)=>{const b=Array.isArray(d[1])?d[1].map(x=>'<p>'+T(x)+'</p>').join(''):'<p>'+T(d[1])+'</p>';return `<div class="clue"><div class="hd" onclick="this.classList.add('hide');this.nextElementSibling.classList.remove('hide')">الدليل ${j+1}</div><div class="hide">${img(c.img+'_clue'+(j+1))}<div class="bd"><b>${T(d[0])}</b>${b}</div></div></div>`;}).join('')+'</div>';
 if(c.questions)h+='<h3>أسئلة التحقيق</h3><div class="box"><ol>'+c.questions.map(q=>'<li>'+T(q)+'</li>').join('')+'</ol></div>';
 if(c.hints)h+=`<div class="box"><button class="alt" onclick="this.nextElementSibling.classList.remove('hide');this.remove()">تلميحات للمعلمة</button><ol class="hide">${c.hints.map(q=>'<li>'+T(q)+'</li>').join('')}</ol></div>`;
 h+='<h3>التصويت: من الفاعل؟</h3><div class="box">'+(c.suspects||[]).map((s,j)=>`<button class="vote" onclick="flexVote(this)">${E(s.name)} <span class="n">0</span></button> `).join('')+'</div>';
 h+=`<div class="box"><button onclick="this.nextElementSibling.classList.remove('hide');this.remove()">اكشف الحل</button><div class="hide"><h3>${T(c.verdict_label||'الحل')}: <span class="lat" dir="ltr">${E(c.verdict||'')}</span></h3>${(c.verdict_text||[]).map(p=>'<p>'+T(p)+'</p>').join('')}${(c.proof||[]).map(p=>`<p><b>${T(p[0])}: </b>${T(p[1])}</p>`).join('')}${c.solution_short?'<p><b>'+T(c.solution_short)+'</b></p>':''}${c.history?'<p>'+T(c.history)+'</p>':''}</div></div>`;
 if(c.words)h+='<h3>كلمات فرنسية من القضية</h3><div class="box">'+c.words.map(w=>`<span lang="fr" dir="ltr">${E(w[0])}</span>: ${T(w[1])}`).join('<br>')+'</div>';
 if(c.values)h+=`<h3>نقاش القيم: ${T(c.values_title||'')}</h3><div class="box">${T(c.values_sub||'')}<ol>${c.values.map(q=>'<li>'+T(q)+'</li>').join('')}</ol></div>`;
 shell(c.title,h,'flexHome()');}
window.flexVote=function(b){const n=b.querySelector('.n');n.textContent=+n.textContent+1;b.classList.add('on');};
function storyV(sec,i,j){j=j||0;const s=sec.stories[j]||{};const qs=pick(s,['discussion_questions','questions'])||[];
 let h=`<h2>${T(sec.title)}</h2>${goal(sec.goal||'قراءة قصص قصيرة بنهايات غير متوقعة ومناقشة قيمها.')}${tl(sec.timeline)}<div class="sgrid"><div class="slist">${sec.stories.map((x,k)=>`<button class="${k==j?'on':''}" onclick="flexStory(${i},${k})">${T(x.title)}</button>`).join('')}</div><div class="box story">${img(s.img)}<h3>${T(s.title)}</h3>${s.inspired_by?`<small>بروح: ${T(s.inspired_by)}${s.invented?' · شخصيات متخيلة':''}</small>`:''}${P(s.text)}`;
 if(s.question)h+=`<p><b>${T(s.question)}</b></p>`;
 const tw=pick(s,['answer','twist','twist_note']);if(tw)h+=`<button onclick="this.nextElementSibling.classList.remove('hide');this.remove()">اكشف سر النهاية</button><div class="hide box">${P(tw)}</div>`;
 if(s.moral)h+=`<p><b>العبرة: </b>${T(s.moral)}</p>`;
 if(qs.length)h+='<h3>أسئلة للنقاش</h3><ol>'+[].concat(qs).map(q=>'<li>'+T(q)+'</li>').join('')+'</ol>';
 h+='</div></div>';shell(sec.title,h,'flexHome()');}
window.flexStory=function(i,j){storyV(FLEX.stories[i],i,j);};
const LB={values_link:'القيمة المرتبطة',activity:'النشاط',discussion:'أسئلة للنقاش',teacher_notes:'ملاحظات للمعلمة',prep_by_teacher:'تحضير المعلمة',safety_notes:'السلامة',fun_fact:'معلومة طريفة',variations:'أفكار إضافية',moral:'العبرة',scoring:'طريقة النقاط',materials:'الأدوات',intro:'المقدمة'};
function extra(s,skip){let h='';for(const k in s){if(skip.includes(k))continue;const v=s[k];if(v==null||typeof v=='boolean'||typeof v=='number')continue;
 h+='<div class="box">'+(LB[k]?'<b>'+LB[k]+'</b>':'')+(Array.isArray(v)?'<ul>'+v.map(x=>'<li>'+(typeof x=='object'?Object.values(x).map(T).join(' · '):T(x))+'</li>').join('')+'</ul>':(typeof v=='object'?Object.values(v).map(T).join('<br>'):P(v)))+'</div>';}return h;}
const SK=['how_sure','id','img','title','name','subtitle','goal','timeline','illustration_prompt','image_prompt','invented','section'];
function factV(s){const items=pick(s,['quiz','questions','items'])||[];let h=`<h2>${T(s.title)}</h2>${img(s.img)}${goal(s.goal)}${tl(s.timeline)}`;if(Array.isArray(s.facts))h+='<h3>الحقائق</h3><div class="clues">'+s.facts.map((f,j)=>`<div class="clue"><div class="hd" onclick="this.classList.add(\'hide\');this.nextElementSibling.classList.remove(\'hide\')">حقيقة ${j+1}</div><div class="hide bd"><b>${T(f.title||'')}</b><p>${T(f.text||f)}</p></div></div>`).join('')+'</div>';if(items.length)h+='<h3>مسابقة سريعة</h3>';
 h+=items.map((q,j)=>{const opts=pick(q,['options','choices'])||[];let a=pick(q,['answer_index','answer','correct','a']);if(typeof a=='string'&&opts.indexOf(a)>=0)a=opts.indexOf(a);
  const ex=pick(q,['explain','explanation','fact','info'])||'';
  return `<div class="box"><b>${j+1}. ${T(pick(q,['q','question','text','statement']))}</b>${opts.length?opts.map((o,k)=>`<button class="opt" onclick="flexAns(this,${k},${+a})">${T(o)}</button>`).join(''):''}${opts.length?`<div class="fb hide"></div><div class="hide">${P(ex)}</div>`:`<button onclick="this.nextElementSibling.classList.remove('hide');this.remove()">اكشف</button><div class="hide">${P(a!=null?a:'')}${P(ex)}</div>`}</div>`;}).join('');
 h+=extra(s,SK.concat(['quiz','questions','items','facts']));shell(s.title,h,'flexHome()');}
window.flexAns=function(b,k,a){const box=b.parentElement;if(box.dataset.done)return;box.dataset.done=1;const os=box.querySelectorAll('.opt');os[a]&&os[a].classList.add('ok');if(k!=a)b.classList.add('no');const f=box.querySelector('.fb');f.textContent=k==a?'إجابة صحيحة، أحسنتَ':'ليست هذه، الإجابة الصحيحة مظللة بالأخضر';f.classList.remove('hide');f.nextElementSibling.classList.remove('hide');};
function diyV(s){let h=`<h2>${T(s.title)}</h2>${img(s.img)}${goal(s.goal)}${tl(s.timeline)}`;const m=pick(s,['materials','tools']),st=pick(s,['steps','instructions']);
 if(m)h+='<h3>الأدوات</h3><div class="box"><ul>'+[].concat(m).map(x=>'<li>'+T(typeof x=='object'?Object.values(x).join(' '):x)+'</li>').join('')+'</ul></div>';
 if(st)h+='<h3>الخطوات</h3><div class="box"><ol>'+[].concat(st).map(x=>'<li>'+T(typeof x=='object'?Object.values(x).join(' '):x)+'</li>').join('')+'</ol></div>';
 h+=extra(s,SK.concat(['materials','tools','steps','instructions']));shell(s.title,h,'flexHome()');}
function puzV(s){const items=pick(s,['puzzles','items','questions','riddles'])||[];let h=`<h2>${T(s.title)}</h2>${img(s.img)}${goal(s.goal)}${tl(s.timeline)}`;
 (s.rounds||[]).forEach(r=>{h+=`<h3>${T(r.name||'')}</h3>`+(r.instructions?`<div class="box">${P(r.instructions)}</div>`:'')+(r.items||[]).map((q,j)=>`<div class="box"><b>${j+1}. </b>${P(pick(q,['puzzle','q','question','text']))}${q.hint?`<button onclick="this.nextElementSibling.classList.remove('hide');this.remove()">تلميح</button><div class="hide">${P(q.hint)}</div> `:''}<button class="alt" onclick="this.nextElementSibling.classList.remove('hide');this.remove()">اكشف الإجابة</button><div class="hide">${P(pick(q,['answer','a','solution']))}${P(q.explain||'')}</div></div>`).join('');});
 h+=items.map((q,j)=>`<div class="box"><b>${j+1}. </b>${P(pick(q,['q','question','text','puzzle']))}<button class="alt" onclick="this.nextElementSibling.classList.remove('hide');this.remove()">اكشف الإجابة</button><div class="hide">${P(pick(q,['answer','a','solution']))}${P(pick(q,['explain','explanation'])||'')}</div></div>`).join('');
 h+=extra(s,SK.concat(['puzzles','items','questions','riddles','rounds']));shell(s.title,h,'flexHome()');}
})();
(function(){function addBtn(){try{if(typeof cur!=='undefined'&&cur!==0)return;const pg=document.getElementById('page');if(!pg||pg.querySelector('.flexbtn'))return;const t=pg.querySelector('button.big')||pg.lastElementChild;if(!t)return;const b=document.createElement('button');b.className='big flexbtn';b.textContent='حصص Flex';b.onclick=flexOpen;t.insertAdjacentElement('afterend',b);t.insertAdjacentText('afterend',' ');}catch(e){}}
const o=window.render;if(typeof o==='function'){window.render=function(){const r=o.apply(this,arguments);addBtn();return r;};try{render=window.render}catch(e){}}
new MutationObserver(addBtn).observe(document.getElementById('page')||document.body,{childList:true});setTimeout(addBtn,300);})();
