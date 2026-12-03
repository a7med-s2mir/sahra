/* سهرة - لعبة افيهات الأفلام (نسخة 4: تلميع بصري + صوت أقوى) */
(function(){
"use strict";
var ALL=QUOTES1.concat(QUOTES2,QUOTES3);

// ---------- أدوات ----------
function $(id){return document.getElementById(id);}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function vibrate(p){if(navigator.vibrate){try{navigator.vibrate(p);}catch(e){}}}

var MOVIES=[];(function(){var seen={};ALL.forEach(function(q){if(!seen[q.m]){seen[q.m]=1;MOVIES.push(q.m);}});})();

// ---------- الصوتيات (WebAudio) ----------
var AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended'){AC.resume();}return AC;}
function tone(freq,dur,type,vol,when){
  var c=ac();if(!c)return;
  var o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.value=freq;
  var t=c.currentTime+(when||0);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol||0.18,t+0.015);
  g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g);g.connect(c.destination);
  o.start(t);o.stop(t+dur+0.05);
}
// iOS: فتح الصوت أول ما المستخدم يلمس الشاشة
var unlocked=false;
function unlockAudio(){
  var c=ac();if(c&&c.state==='suspended'){c.resume();}
  if(!unlocked){unlocked=true;
    try{var b=c.createBuffer(1,1,22050);var s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);}catch(e){}
  }
  if('speechSynthesis' in window){speechSynthesis.getVoices();}
}
document.addEventListener('pointerdown',unlockAudio);
document.addEventListener('touchstart',unlockAudio);

function sndCorrect(){tone(660,.14,'sine',.2,0);tone(880,.2,'sine',.2,.12);tone(1320,.28,'sine',.16,.26);}
function sndWrong(){tone(180,.3,'sawtooth',.15,0);tone(140,.4,'sawtooth',.12,.1);}
function sndTick(){tone(1200,.05,'square',.06,0);}
function sndBell(){tone(1568,.9,'sine',.25,0);tone(1568,.9,'sine',.15,.18);tone(2093,.7,'sine',.1,.05);}
function sndWin(){[523,659,784,1047,1319].forEach(function(f,i){tone(f,.35,'sine',.18,i*.14);});}

// ---------- قراءة الإفيه صوتيًا (hint) ----------
// نقطة التبديل: AUDIO_CLIPS[رقم السؤال في البنك] = مسار مقطع صوتي حقيقي.
// لو المقطع موجود يتشغل مباشرة، غير كده بنقرأ النص آليًا.
var AUDIO_CLIPS=window.AUDIO_CLIPS||{};
var clipEl=null;
function sanitizeForSpeech(t){
  return String(t)
    .replace(/[«»"']/g,'')
    .replace(/\.\s*\.\s*\.?/g,'، ')   // النقطتين تصبح وقفة طبيعية
    .replace(/\s*-\s*/g,'، ')
    .replace(/\s{2,}/g,' ')
    .trim();
}
function pickArVoice(){
  var vs=[];try{vs=speechSynthesis.getVoices()||[];}catch(e){}
  for(var i=0;i<vs.length;i++){if(/^ar[-_]EG/i.test(vs[i].lang))return vs[i];}
  for(var j=0;j<vs.length;j++){if(/^ar/i.test(vs[j].lang))return vs[j];}
  return null;
}
function setSoundLabel(t){$('soundlabel').textContent=t;}
function setSpeaking(on){$('btn-sound').classList.toggle('speaking',!!on);}
function playQuoteAudio(idx){
  var sb=$('btn-sound');
  var url=AUDIO_CLIPS[String(idx)]||AUDIO_CLIPS[idx];
  if(url){ // مقطع حقيقي مسجل
    try{
      if(!clipEl){clipEl=new Audio();}
      clipEl.src=url;
      setSpeaking(true);
      clipEl.onended=function(){setSpeaking(false);setSoundLabel('اسمعه تاني');};
      clipEl.onerror=function(){setSpeaking(false);speakTTS(ALL[idx].q,sb);};
      var p=clipEl.play();
      if(p&&p.catch){p.catch(function(){setSpeaking(false);speakTTS(ALL[idx].q,sb);});}
      return;
    }catch(e){/* نكمل بالقراءة الآلية */}
  }
  speakTTS(ALL[idx].q,sb);
}
function speakTTS(raw,sb){
  if(!('speechSynthesis' in window)){hintFail(sb);return;}
  try{
    speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(sanitizeForSpeech(raw));
    u.lang='ar-EG';u.rate=0.92;u.pitch=1;
    var v=pickArVoice();if(v)u.voice=v;
    var started=false;
    u.onstart=function(){started=true;setSpeaking(true);};
    u.onend=function(){setSpeaking(false);setSoundLabel('اسمعه تاني');};
    u.onerror=function(){setSpeaking(false);setSoundLabel('اسمعه تاني');};
    speechSynthesis.speak(u);
    setTimeout(function(){
      if(started)return;
      try{speechSynthesis.resume();speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}
      setTimeout(function(){if(!started){setSpeaking(false);hintFail(sb);}},1800);
    },1200);
  }catch(e){setSpeaking(false);hintFail(sb);}
}
function hintFail(sb){
  setSoundLabel('الصوت مش راضي يشتغل');
  var h=$('soundhint');
  h.textContent='اتأكد إن زرار الصامت (الجنبي) مفتوح والصوت عالي وجرب تاني. لو مش شغال: حد يقرا الإفيه بصوت عالي وكملوا عادي';
  h.style.visibility='visible';
}
if('speechSynthesis' in window){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){speechSynthesis.getVoices();};}

// ---------- كونفيتي ----------
var cv=$('confetti'),cx=cv.getContext('2d'),parts=[],confOn=false;
function rs(){cv.width=innerWidth;cv.height=innerHeight;}addEventListener('resize',rs);rs();
function confetti(n){
  var cols=['#f43f5e','#fbbf24','#22d3ee','#a78bfa','#34d399','#fde68a'];
  for(var i=0;i<n;i++){parts.push({x:Math.random()*cv.width,y:-20-Math.random()*80,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,s:6+Math.random()*8,c:cols[i%cols.length],r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3});}
  if(!confOn){confOn=true;requestAnimationFrame(step);}
}
function step(){
  cx.clearRect(0,0,cv.width,cv.height);
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
    if(p.y>cv.height+30){parts.splice(i,1);continue;}
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);cx.restore();}
  if(parts.length){requestAnimationFrame(step);}else{confOn=false;cx.clearRect(0,0,cv.width,cv.height);}
}

// ---------- حالة اللعبة ----------
var S={players:[],turn:0,qIdx:[],qi:0,perPlayer:10,hintUsed:false,answered:false,timer:null,timeLeft:20,lastTick:0};
var QUESTION_TIME=20;

function show(id){document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('on');});$(id).classList.add('on');}

// ---------- شاشة البداية ----------
var pcount=2;
function renderNames(){
  var w=$('pnames');w.innerHTML='';
  for(var i=0;i<pcount;i++){
    var inp=document.createElement('input');
    inp.className='pname';inp.maxLength=16;
    inp.placeholder='لاعب '+(i+1);
    inp.value=(S.players[i]&&S.players[i].name)||'';
    inp.dataset.i=i;
    w.appendChild(inp);
  }
}
$('pcount').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  pcount=+b.dataset.n;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('sel',x===b);});
  renderNames();
});
$('rounds').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  S.perPlayer=+b.dataset.r;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('sel',x===b);});
});
renderNames();

// بناء مجموعة أسئلة متنوعة: كل فيلم يظهر مرة واحدة قبل ما أي فيلم يتكرر
function buildDeck(need){
  var byFilm={};
  ALL.forEach(function(q,i){(byFilm[q.m]=byFilm[q.m]||[]).push(i);});
  var films=shuffle(Object.keys(byFilm));
  films.forEach(function(f){shuffle(byFilm[f]);});
  var deck=[];
  while(deck.length<need){
    var added=false;
    for(var fi=0;fi<films.length&&deck.length<need;fi++){
      var pool=byFilm[films[fi]];
      if(pool.length){deck.push(pool.pop());added=true;}
    }
    if(!added)break; // استنفدنا البنك كله
  }
  return deck;
}
function freshStats(){return {ns:0,ws:0,wr:0};}
$('btn-start').addEventListener('click',function(){
  unlockAudio();
  var names=[];document.querySelectorAll('.pname').forEach(function(inp){names.push(inp.value.trim()||inp.placeholder);});
  S.players=names.map(function(n){return {name:n,score:0,stats:freshStats()};});
  S.qIdx=buildDeck(S.players.length*S.perPlayer+4);
  S.qi=0;S.turn=0;
  startTurn();
});

// ---------- جولة لاعب ----------
function curPlayer(){return S.players[S.turn%S.players.length];}

var PCOLORS=['#fb7185','#38bdf8','#a78bfa','#34d399'];
function pcolor(i){return PCOLORS[i%PCOLORS.length];}
function renderHud(deltaIdx,delta){
  var hud=$('scorehud');hud.innerHTML='';
  S.players.forEach(function(p,i){
    var d=document.createElement('span');
    d.className='ptag'+((i===S.turn%S.players.length)?' me':'');
    var dot=document.createElement('span');dot.className='dot';dot.style.background=pcolor(i);dot.style.color=pcolor(i);
    d.appendChild(dot);
    var nm=document.createElement('span');nm.textContent=p.name;
    var pts=document.createElement('span');pts.className='ppts';pts.textContent=p.score;
    d.appendChild(nm);d.appendChild(pts);
    if(i===deltaIdx&&delta){
      d.classList.add('bump');
      var f=document.createElement('span');
      f.className='delta '+(delta>0?'plus':'minus');
      f.textContent=(delta>0?'+':'−')+Math.abs(delta);
      d.appendChild(f);
    }
    hud.appendChild(d);
  });
}

function startTurn(){
  show('scr-game');
  if(S.turn>=S.players.length*S.perPlayer||S.qi>=S.qIdx.length){endGame();return;}
  S.hintUsed=false;S.answered=false;
  if('speechSynthesis' in window){speechSynthesis.cancel();}
  if(clipEl){try{clipEl.pause();}catch(e){}}
  var q=ALL[S.qIdx[S.qi]];S.qi++;
  if(!q){endGame();return;}
  var others=shuffle(MOVIES.filter(function(m){return m!==q.m;})).slice(0,3);
  var opts=shuffle([q.m].concat(others));
  renderHud(-1,0);
  var tb=$('turnbadge');
  var ci=S.turn%S.players.length;
  tb.innerHTML='';
  var td=document.createElement('span');td.className='dot';td.style.background=pcolor(ci);td.style.color=pcolor(ci);
  tb.appendChild(td);
  tb.appendChild(document.createTextNode('دور '+curPlayer().name));
  tb.style.borderColor=pcolor(ci)+'77';
  $('qtext').textContent='«'+q.q+'»';
  var sb=$('btn-sound');sb.classList.remove('used');sb.disabled=false;setSpeaking(false);setSoundLabel('اسمع الإفيه');
  $('soundhint').textContent='لو سمعت الصوت، الإجابة الصح بنقطة واحدة بس';
  $('soundhint').style.visibility='visible';
  $('feedback').textContent='';$('feedback').className='feedback';
  var card=$('qcard');card.classList.remove('enter');void card.offsetWidth;card.classList.add('enter');
  var ow=$('opts');ow.innerHTML='';
  opts.forEach(function(m){
    var b=document.createElement('button');b.className='opt';b.textContent=m;
    b.addEventListener('click',function(){answer(b,m,q);});
    ow.appendChild(b);
  });
  startTimer();
}

$('btn-sound').addEventListener('click',function(){
  if(S.answered)return;
  S.hintUsed=true;
  var sb=this;sb.classList.add('used');
  setSoundLabel('بيشتغل...');
  unlockAudio();
  playQuoteAudio(S.qIdx[S.qi-1]);
});

// ---------- المؤقت ----------
function startTimer(){
  stopTimer();
  S.timeLeft=QUESTION_TIME;S.lastTick=QUESTION_TIME;
  var bar=$('tbar');bar.classList.remove('low');bar.firstElementChild.style.width='100%';
  S.timer=setInterval(function(){
    S.timeLeft=Math.max(0,S.timeLeft-0.1);
    var pct=S.timeLeft/QUESTION_TIME*100;
    bar.firstElementChild.style.width=pct+'%';
    if(S.timeLeft<=5){bar.classList.add('low');
      var sec=Math.ceil(S.timeLeft);
      if(sec<S.lastTick&&sec>0){S.lastTick=sec;sndTick();}
    }
    if(S.timeLeft<=0){stopTimer();timeoutQ();}
  },100);
}
function stopTimer(){if(S.timer){clearInterval(S.timer);S.timer=null;}}

// ---------- الإجابة ----------
function lockOpts(q,el,ok){
  document.querySelectorAll('#opts .opt').forEach(function(b){
    b.disabled=true;
    if(b.textContent===q.m)b.classList.add('right');
    else if(b===el&&!ok)b.classList.add('wrong');
    else b.classList.add('dim');
  });
}
function answer(el,choice,q){
  if(S.answered)return;S.answered=true;stopTimer();
  setSpeaking(false);
  if('speechSynthesis' in window){speechSynthesis.cancel();}
  if(clipEl){try{clipEl.pause();}catch(e){}}
  var p=curPlayer();var idx=S.turn%S.players.length;var delta;
  if(choice===q.m){
    var pts=S.hintUsed?1:2;
    p.score+=pts;delta=pts;
    if(S.hintUsed)p.stats.ws++;else p.stats.ns++;
    $('feedback').textContent='صح! +'+(pts===2?'نقطتين':'نقطة');
    $('feedback').classList.add('good');
    sndCorrect();vibrate(60);confetti(70);
  }else{
    p.score-=1;delta=-1;p.stats.wr++;
    $('feedback').textContent='غلط! الإجابة: '+q.m+' (−1)';
    $('feedback').classList.add('bad');
    sndWrong();vibrate([80,60,120]);
  }
  renderHud(idx,delta);
  lockOpts(q,el,choice===q.m);
  S.turn++;
  setTimeout(startTurn,1900);
}
function timeoutQ(){
  if(S.answered)return;S.answered=true;
  setSpeaking(false);
  if('speechSynthesis' in window){speechSynthesis.cancel();}
  var q=ALL[S.qIdx[S.qi-1]];
  var p=curPlayer();p.score-=1;p.stats.wr++;
  sndBell();vibrate([150,80,150]);
  $('feedback').textContent='الوقت خلص! الإجابة: '+q.m+' (−1)';
  $('feedback').classList.add('bad');
  renderHud(S.turn%S.players.length,-1);
  lockOpts(q,null,false);
  S.turn++;
  setTimeout(startTurn,2100);
}

// ---------- النهاية ----------
function statLine(p){
  var parts=[];
  if(p.stats.ns)parts.push(p.stats.ns+' من غير صوت');
  if(p.stats.ws)parts.push(p.stats.ws+' بالصوت');
  if(p.stats.wr)parts.push(p.stats.wr+' غلط');
  return parts.length?parts.join(' · '):'مجاوبش ولا سؤال صح';
}
function endGame(){
  stopTimer();
  setSpeaking(false);
  if('speechSynthesis' in window){speechSynthesis.cancel();}
  if(clipEl){try{clipEl.pause();}catch(e){}}
  var rank=S.players.slice().sort(function(a,b){return b.score-a.score;});
  var top=rank[0];
  var tie=rank.filter(function(p){return p.score===top.score;});
  $('winner').textContent=tie.length>1?'تعادل!':(top.name+' كسب!');
  var t=$('scoretable');t.innerHTML='';
  rank.forEach(function(p,i){
    var r=document.createElement('div');
    r.className='srow'+(i===0&&tie.length===1?' first':'')+(i===1?' r2':'')+(i===2?' r3':'');
    var rk=document.createElement('div');rk.className='rank';rk.textContent=i+1;
    var info=document.createElement('div');info.className='sinfo';
    var nm=document.createElement('div');nm.className='sname';
    var pi=S.players.indexOf(p);
    var nd=document.createElement('span');nd.className='dot';nd.style.background=pcolor(pi);nd.style.color=pcolor(pi);
    nm.appendChild(nd);
    nm.appendChild(document.createTextNode(p.name));
    var st=document.createElement('div');st.className='sstats';st.textContent=statLine(p);
    info.appendChild(nm);info.appendChild(st);
    var pts=document.createElement('div');pts.className='spts';
    pts.innerHTML=p.score+' <small>نقطة</small>';
    r.appendChild(rk);r.appendChild(info);r.appendChild(pts);
    t.appendChild(r);
  });
  sndWin();confetti(160);
  show('scr-end');
}
$('btn-again').addEventListener('click',function(){
  S.players.forEach(function(p){p.score=0;p.stats=freshStats();});
  S.qIdx=buildDeck(S.players.length*S.perPlayer+4);
  S.qi=0;S.turn=0;
  startTurn();
});
$('btn-home').addEventListener('click',function(){show('scr-home');});
})();
