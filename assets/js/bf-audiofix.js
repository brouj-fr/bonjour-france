/* Read-aloud fix: "اقرأ الشريحة" / read-lesson used to stay silent when one word of a slide had no recording
   (the whole sentence was dropped) or when the slide had no text. Now every recorded line / sentence / word is played,
   using only the existing recordings (AUDIO_FEMALE / AUDIO_MALE) through the site's own say(). */
(function(){
  function fold(t){return String(t||'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();}
  var F={},M={};
  if(typeof AUDIO_FEMALE!=='undefined')for(var k in AUDIO_FEMALE)F[fold(k).toLowerCase()]=1;
  if(typeof AUDIO_MALE!=='undefined')for(var k2 in AUDIO_MALE)M[fold(k2).toLowerCase()]=1;
  function has(t){t=fold(t).toLowerCase();return !!(t&&(F[t]||M[t]));}
  function clean(t){return fold(t).replace(/\((e|ne|s|es|le)\)/gi,'').replace(/[«»"“”]/g,'').replace(/^\s*(\d+[.)]|[a-c]\))\s+/,'').replace(/\s*\.\.+\s*/g,' ').trim();}
  function pieces(lines){var out=[];
    lines.forEach(function(line){var l=clean(line);if(!l)return;
      if(has(l)){out.push(l);return;}
      var parts=l.split(/\s+[-–\/]\s+|(?<=[.!?;:])\s+/);
      parts.forEach(function(s){s=s.trim();if(!s)return;if(has(s)){out.push(s);return;}
        var s2=s.replace(/[.!?;:,]+$/,'');if(has(s2)){out.push(s2);return;}
        (s.match(/[A-Za-zÀ-ÿŒœ]+(?:['’\-][A-Za-zÀ-ÿŒœ]+)*|\d+/g)||[]).forEach(function(w){
          if(has(w))out.push(w);else if(has(w.charAt(0).toUpperCase()+w.slice(1)))out.push(w.charAt(0).toUpperCase()+w.slice(1));});
      });
    });
    return out;}
  window.bfPieces=function(t){return pieces([t]);};
  var run=0,inner=false;
  window.sayLines=function(lines,onend){var my=++run,list=pieces(lines),i=0;
    if(!list.length){if(onend)onend();return false;}
    (function next(){if(my!==run)return;if(i>=list.length){if(onend)onend();return;}inner=true;try{say(list[i++],function(){if(my===run)setTimeout(next,120);});}finally{inner=false;}})();
    return true;};
  var _stop=window.stopSay;window.stopSay=function(){if(!inner)run++;return _stop&&_stop.apply(this,arguments);};
  window.svRead=function(b){var v=b.closest('.sv');if(!v||typeof SLIDEDATA==='undefined')return;var S=SLIDEDATA[v.dataset.n]||[],i=+v.dataset.i||0;
    var lines=(S[i]&&S[i].l)||[];
    if(!lines.join('').trim()){var l=(typeof L!=='undefined')&&L.find(function(x){return x.n==v.dataset.n;});lines=l?['Leçon '+l.n,l.t]:[];}
    window.stopSay();var ok=window.sayLines(lines);if(!ok&&typeof toast==='function')toast('لا يوجد تسجيل صوتي لهذه الشريحة');};
})();
/* Simulation bridge: on file:// the sim iframe cannot touch parent.* (opaque origin), so it was silent.
   The sim now posts messages; the page plays the existing recordings through simSay/simStop. */
(function(){
  window.addEventListener('message',function(e){var d=e.data;if(!d||typeof d!=='object'||!d.bfSim)return;
    try{
      if(d.bfSim==='say'&&typeof window.simSay==='function')window.simSay(String(d.t||''),d.who);
      else if(d.bfSim==='stop'&&typeof window.simStop==='function')window.simStop();
      else if(d.bfSim==='hello'&&e.source)e.source.postMessage({bfSim:'ar',on:document.body.classList.contains('showAr')},'*');
    }catch(err){}
  });
})();
