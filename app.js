const $=id=>document.getElementById(id);
const QUOTES=QUOTES1.concat(QUOTES2);
const MOVIES=[...new Set(QUOTES.map(q=>q.m))];
function go(id){document.querySelectorAll('.screen,.split').forEach(s=>s.classList.remove('on'));$(id).classList.add('on');}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function vib(ms){try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}}

// صوت
let AC=null;
function beep(f,d,type,vol){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||.15,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const sOK=()=>{beep(660,.12);setTimeout(()=>beep(990,.18),90);};
const sNO=()=>beep(160,.3,'sawtooth',.12);
const sTick=()=>beep(880,.05,'square',.06);
const sWin=()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25),i*140));};

// كونفيتي
const cv=$('confetti'),cx=cv.getContext('2d');let parts=[];
function sizeCv(){cv.width=innerWidth;cv.height=innerHeight;}addEventListener('resize',sizeCv);sizeCv();
function confetti(n){const C=['#ff4d6d','#33d6ff','#ffd93d','#1db954','#d24dff','#ff8f3d'];for(let i=0;i<n;i++)parts.push({x:Math.random()*cv.width,y:-20,vx:(Math.random()-.5)*4,vy:2+Math.random()*4,s:4+Math.random()*7,c:C[i%C.length],r:Math.random()*Math.PI});}
(function loop(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.y<cv.height+30);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.1;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);cx.restore();});requestAnimationFrame(loop);})();

// ===== أفيهات: لوحدك =====
let Q={};
function quizStart(players){
  if(players===2){duelStart();return;}
  Q={list:shuffle(QUOTES).slice(0,10),i:0,score:0,streak:0,timer:null};
  go('quiz');qShow();
}
function qOptions(q){const others=shuffle(MOVIES.filter(m=>m!==q.m)).slice(0,3);return shuffle([q.m,...others]);}
function qShow(){
  const q=Q.list[Q.i];Q.locked=false;
  $('qnum').textContent='سؤال '+(Q.i+1)+' من '+Q.list.length;
  $('qtext').textContent='"'+q.q+'"';
  $('qscore').textContent='النقاط: '+Q.score;
  $('qstreak').textContent=Q.streak>1?'🔥'+Q.streak:'';
  const box=$('qopts');box.innerHTML='';
  qOptions(q).forEach(m=>{const b=document.createElement('button');b.className='opt';b.textContent=m;b.onclick=()=>qPick(b,m,q);box.appendChild(b);});
  clearInterval(Q.timer);let t=15;const bar=$('qtimer');bar.style.width='100%';
  Q.timer=setInterval(()=>{t-=.2;bar.style.width=(t/15*100)+'%';if(t<=0){clearInterval(Q.timer);if(!Q.locked)qPick(null,null,q);}},200);
}
function qPick(btn,m,q){
  if(Q.locked)return;Q.locked=true;clearInterval(Q.timer);
  document.querySelectorAll('#qopts .opt').forEach(b=>{if(b.textContent===q.m)b.classList.add('right');});
  if(m===q.m){btn.classList.add('right');Q.score+=10+Q.streak*2;Q.streak++;sOK();vib(40);confetti(30);}
  else{if(btn)btn.classList.add('wrong');Q.streak=0;sNO();vib(120);}
  setTimeout(()=>{Q.i++;Q.i<Q.list.length?qShow():quizEnd();},900);
}
function quizEnd(quit){
  clearInterval(Q.timer);
  const best=+(localStorage.getItem('sahra_best')||0);
  if(!quit&&Q.score>best)localStorage.setItem('sahra_best',Q.score);
  $('rtitle').textContent=quit?'خلصت اللعبة':'انتهت الجولة! 🎬';
  $('rsub').textContent=quit?'':'أحسن نتيجة: '+Math.max(best,Q.score);
  $('rscore').textContent=quit?'':'نتيجتك: '+Q.score;
  $('rtrophy').textContent=quit?'🎬':(Q.score>=70?'🏆':Q.score>=40?'🌟':'💪');
  $('ragain').onclick=()=>quizStart(1);
  go('result');if(!quit){sWin();confetti(120);}
}

// ===== أفيهات: تحدي اتنين =====
let D={};
function duelStart(){D={list:shuffle(QUOTES).slice(0,10),i:0,s1:0,s2:0};go('duel');dShow();}
function dShow(){
  const q=D.list[D.i];D.locked1=false;D.locked2=false;D.t1=null;D.t2=null;D.start=Date.now();
  $('dquote1').textContent='"'+q.q+'"';$('dquote2').textContent='"'+q.q+'"';
  $('d1score').textContent='النقاط: '+D.s1;$('d2score').textContent='النقاط: '+D.s2;
  [['d1opts',1],['d2opts',2]].forEach(([id,p])=>{const box=$(id);box.innerHTML='';
    qOptions(q).forEach(m=>{const b=document.createElement('button');b.className='opt';b.style.fontSize='13px';b.style.padding='11px 6px';b.textContent=m;b.onclick=()=>dPick(p,b,m,q);box.appendChild(b);});});
}
function dPick(p,btn,m,q){
  const locked=p===1?'locked1':'locked2';if(D[locked])return;D[locked]=true;
  const other=p===1?'locked2':'locked1';
  if(m===q.m){btn.classList.add('right');const fast=!D[other];
    if(p===1)D.s1+=fast?3:2;else D.s2+=fast?3:2;
    sOK();vib(40);
    if(D[other])dNext(q);
  }else{btn.classList.add('wrong');sNO();vib(120);
    if(D[other])dNext(q);}
}
function dNext(q){setTimeout(()=>{document.querySelectorAll('#d1opts .opt,#d2opts .opt').forEach(b=>{if(b.textContent===q.m)b.classList.add('right');});setTimeout(()=>{D.i++;D.i<D.list.length?dShow():duelEnd();},900);},100);}
function duelEnd(){
  const w=D.s1>D.s2?'اللاعب ١ 🔴':D.s2>D.s1?'اللاعب ٢ 🔵':'تعادل! 🤝';
  $('rtitle').textContent=w==='تعادل! 🤝'?w:'الفائز: '+w;
  $('rsub').textContent='';$('rscore').textContent=D.s1+' - '+D.s2;
  $('rtrophy').textContent='🏆';$('ragain').onclick=duelStart;
  go('result');sWin();confetti(150);
}

// ===== مثّلها =====
let C={};
(function(){const box=$('cchips');Object.keys(CHARADES).forEach((k,i)=>{const c=document.createElement('button');c.className='chip'+(i===0?' sel':'');c.textContent=k;c.onclick=()=>{document.querySelectorAll('#cchips .chip').forEach(x=>x.classList.remove('sel'));c.classList.add('sel');C.cat=k;};box.appendChild(c);});C.cat=Object.keys(CHARADES)[0];})();
function charStart(){
  C={s1:0,s2:0,turn:1,pool:shuffle(CHARADES[C.cat]),t:60,timer:null};
  C.t1name=$('team1').value||'فريق ١';C.t2name=$('team2').value||'فريق ٢';
  go('cgame');charTurn();
}
function charTurn(){
  C.t=60;
  $('cturn').textContent='دور: '+(C.turn===1?C.t1name:C.t2name);
  $('c1score').textContent=C.t1name+': '+C.s1;$('c2score').textContent=C.t2name+': '+C.s2;
  $('ccat').textContent='الفئة: '+C.cat;
  charNext();
  clearInterval(C.timer);
  C.timer=setInterval(()=>{C.t--;$('ctimer').textContent='⏱️ '+C.t;if(C.t<=5&&C.t>0)sTick();
    if(C.t<=0){clearInterval(C.timer);sNO();vib(200);charSwitch();}},1000);
}
function charSwitch(){C.turn=C.turn===1?2:1;
  $('rtitle').textContent='خلص الوقت! ⏰';$('rsub').textContent='الدور الجاي على: '+(C.turn===1?C.t1name:C.t2name);
  $('rscore').textContent=C.t1name+' '+C.s1+' - '+C.s2+' '+C.t2name;$('rtrophy').textContent='🎭';
  $('ragain').textContent='يلا الدور الجاي';$('ragain').onclick=()=>{$('ragain').textContent='العب تاني';charTurn();};
  go('result');}
function charNext(){if(!C.pool.length)C.pool=shuffle(CHARADES[C.cat]);$('cword').textContent=C.pool.pop();}
function charHit(ok){if(ok){if(C.turn===1)C.s1++;else C.s2++;sOK();confetti(20);}else sTick();
  $('c1score').textContent=C.t1name+': '+C.s1;$('c2score').textContent=C.t2name+': '+C.s2;charNext();}

// ===== أتوبيس كومبليت =====
let B={round:1,timer:null,t:120,scores:{}};
function busStart(){go('bus');busGrid();$('busround').textContent='جولة '+B.round;}
function busGrid(){const g=$('busgrid');g.innerHTML='';shuffle(BUS_CATS).slice(0,9).forEach(c=>{const d=document.createElement('div');d.className='cell';d.textContent=c;d.onclick=()=>{d.classList.toggle('done');sTick();};g.appendChild(d);});}
function busGo(){
  const el=$('busletter'),btn=$('busbtn');btn.disabled=true;
  clearInterval(B.timer);B.t=120;$('bustimer').textContent='⏱️ 2:00';
  let n=0;const spin=setInterval(()=>{el.textContent=BUS_LETTERS[Math.floor(Math.random()*BUS_LETTERS.length)];sTick();n++;
    if(n>14){clearInterval(spin);el.textContent=BUS_LETTERS[Math.floor(Math.random()*BUS_LETTERS.length)];sOK();vib(60);
      btn.disabled=false;btn.textContent='⏱️ ابدأ الوقت';btn.onclick=busTimer;busGrid();}},110);
}
function busTimer(){const btn=$('busbtn');btn.textContent='✋ ستوب!';btn.onclick=busStop;
  clearInterval(B.timer);B.timer=setInterval(()=>{B.t--;const m=Math.floor(B.t/60),s=B.t%60;$('bustimer').textContent='⏱️ '+m+':'+(s<10?'0':'')+s;
    if(B.t<=10&&B.t>0)sTick();if(B.t<=0)busStop();},1000);}
function busStop(){clearInterval(B.timer);sNO();vib(200);const btn=$('busbtn');btn.textContent='🎰 لف حرف';btn.onclick=busGo;}
function busScore(){
  const w=$('busplayers');w.innerHTML='';
  for(let i=1;i<=4;i++){const name='لاعب '+i;B.scores[name]=B.scores[name]||0;
    const d=document.createElement('div');d.className='scoreline';
    d.innerHTML='<span>'+name+'</span><span><button class="chip" onclick="busAdd(\''+name+'\',-10)">-</button> <b id="bs'+i+'">'+B.scores[name]+'</b> <button class="chip" onclick="busAdd(\''+name+'\',10)">+10</button></span>';
    w.appendChild(d);}
  go('busscore');
}
function busAdd(n,v){B.scores[n]=Math.max(0,B.scores[n]+v);busScore();}
function busNextRound(){B.round++;busStart();}

// قفل الشاشة على العمودي قدر الإمكان + منع التكبير المزدوج
document.addEventListener('dblclick',e=>e.preventDefault());
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
