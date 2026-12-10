
/* ================= SCREENS ================= */
let screen='start',curWorld=0,G=null;
function setScreen(name,html){screen=name;shutUp();const ov=$('.overlay');if(ov)ov.remove();app.innerHTML=`<div class="screen scr-${name}">${html}</div>`;}
function on(sel,fn,ev='click'){$$(sel).forEach(el=>el.addEventListener(ev,e=>fn(el,e)));}
const starRow=n=>'★'.repeat(n)+'☆'.repeat(3-n);

function showStart(){showGuide(false);
 setScreen('start',`<div class="start"><div class="guide big">${OWL}</div><h1><span>${esc(NM())}'s</span><br>Learning Adventure</h1><button class="play press" id="play" aria-label="Play">▶</button></div>`);
 on('#play',()=>{ac();sfx.pop();S.plays=(S.plays||0)+1;save();showMap(true);});}

function showMap(greet){showGuide(true);G=null;
 const tiles=WORLDS.map((w,wi)=>{const st=worldStars(wi),max=w.levels.length*3,done=w.levels.every((_,li)=>starsOf(wi,li)>0);
   return `<button class="world" data-w="${wi}" style="background:${w.color}">${done?`<span class="crown emo">👑</span>`:''}<span class="ico emo">${w.ico}</span><span class="lbl">${w.name}</span><span class="wst">⭐ ${st}/${max}</span></button>`;}).join('');
 setScreen('map',`<div class="top"><div class="ttl">Hi, ${esc(NM())}!</div><div class="spacer"></div><div class="pill"><span class="emo">⭐</span>${totalStars()}</div><button class="ibtn speak" id="spk" aria-label="Hear it again">${E('🔊')}</button><button class="ibtn gate" id="gate" aria-label="Grown-ups: hold 3 seconds"><span class="in">${E('⚙️')}</span><span class="tip">grown-ups: hold</span></button></div>
 <div class="worlds">${tiles}<button class="world" id="stk" style="background:linear-gradient(160deg,#ffe066,#ffb703)"><span class="ico emo">🏆</span><span class="lbl">Stickers</span><span class="wst">${S.stickers.length}/${STICKERS.length}</span></button></div>`);
 say(greet?`Hi ${NM()}! I'm Hoot the owl. Let's play and learn! Pick a world.`:`Pick a world, ${NM()}!`);
 on('#spk',()=>say(`Pick a world! Letters, reading, counting, shapes and colors, or thinking games!`));
 on('.world[data-w]',el=>{sfx.pop();showWorld(+el.dataset.w,true);});
 on('#stk',()=>{sfx.pop();showStickers();});
 bindGate($('#gate'));}

function showWorld(wi,speak){curWorld=wi;G=null;showGuide(true);const w=WORLDS[wi];
 const firstOpen=w.levels.findIndex((_,li)=>unlocked(wi,li)&&starsOf(wi,li)===0);
 const btns=w.levels.map((L,li)=>{const lk=!unlocked(wi,li),st=starsOf(wi,li);
   return `<button class="lvl ${lk?'locked':''} ${li===firstOpen?'next':''}" data-l="${li}" style="background:${w.color}" title="${esc(L.about)}"><span class="no">${li+1}</span><span class="li emo">${L.ico}</span>${lk?`<span class="lock emo">🔒</span>`:`<span class="st">${starRow(st)}</span>`}</button>`;}).join('');
 setScreen('world',`<div class="top"><button class="ibtn" id="back" aria-label="Back to map">${E('🗺️')}</button><div class="ttl">${E(w.ico)} ${w.name}</div><div class="spacer"></div><div class="pill"><span class="emo">⭐</span>${worldStars(wi)}/${w.levels.length*3}</div><button class="ibtn speak" id="spk" aria-label="Hear it again">${E('🔊')}</button></div><div class="levels">${btns}</div>`);
 const msg=`${w.name}! ${firstOpen>=0?'Tap the bouncing level to play!':'You did them all! Play any level again for more stars.'}`;
 if(speak)say(msg);
 on('#back',()=>{sfx.tap();showMap();});
 on('#spk',()=>say(msg));
 on('.lvl',el=>{const li=+el.dataset.l;if(!unlocked(wi,li)){sfx.lock();el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');say('This one is still locked. Finish the level before it to open it!');return;}sfx.pop();startLevel(wi,li);});}

function showStickers(){showGuide(true);G=null;
 const cells=STICKERS.map(s=>hasSticker(s)?`<button class="stk" data-n="${esc(s[1])}"><span class="emo">${s[0]}</span></button>`:`<div class="stk no">${E('❔')}</div>`).join('');
 setScreen('stickers',`<div class="top"><button class="ibtn" id="back" aria-label="Back">${E('🗺️')}</button><div class="ttl">${E('🏆')} Sticker Book</div><div class="spacer"></div><div class="pill">${S.stickers.length} / ${STICKERS.length}</div></div><div class="book">${cells}</div>`);
 say(S.stickers.length?`Look at your stickers, ${NM()}! You have ${S.stickers.length}! Tap one!`:`Your sticker book is empty. Finish a level to win a sticker!`);
 on('#back',()=>{sfx.tap();showMap();});
 on('.stk[data-n]',el=>{el.classList.remove('boing');void el.offsetWidth;el.classList.add('boing');sfx.sparkle();burstAt(el,16);say(cap(el.dataset.n)+'!');});}

/* parent gate: press and hold 3 seconds */
function bindGate(btn){if(!btn)return;let t0=0,raf=0,holding=false,fired=false;
 const stop=()=>{holding=false;cancelAnimationFrame(raf);btn.style.setProperty('--p','0deg');};
 const step=()=>{if(!holding)return;const p=Math.min(1,(performance.now()-t0)/3000);btn.style.setProperty('--p',(p*360)+'deg');if(p>=1){stop();fired=true;showSettings();return;}raf=requestAnimationFrame(step);};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();fired=false;holding=true;t0=performance.now();raf=requestAnimationFrame(step);});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,stop));
 btn.addEventListener('contextmenu',e=>e.preventDefault());
 btn.addEventListener('click',()=>{if(!fired)bubble('Grown-ups: press and hold for 3 seconds');});}

function showSettings(){showGuide(false);G=null;
 const st=totalStars(),mx=WORLDS.reduce((a,w)=>a+w.levels.length*3,0);
 const done=WORLDS.map((w,wi)=>`${w.name}: ${w.levels.filter((_,li)=>starsOf(wi,li)>0).length}/${w.levels.length}`).join(' &nbsp;•&nbsp; ');
 setScreen('settings',`<div class="panel">
 <h2>⚙️ Grown-up Settings</h2>
 <div class="stats">⭐ ${st} of ${mx} stars &nbsp;•&nbsp; 🏆 ${S.stickers.length} of ${STICKERS.length} stickers<br>Levels done — ${done}</div>
 <div class="fld"><span>Player name</span><input type="text" id="s-name" maxlength="20" value="${esc(S.name)}"></div>
 <div class="fld"><span>Talking voice</span><input type="checkbox" id="s-voice" ${S.voice?'checked':''}></div>
 <div class="fld"><span>Sound effects</span><input type="checkbox" id="s-sfx" ${S.sfx?'checked':''}></div>
 <div class="fld"><span>Voice speed</span><input type="range" id="s-rate" min="0.6" max="1.3" step="0.05" value="${S.rate}"><b id="s-rate-v">${S.rate}</b></div>
 <div class="fld"><span>Voice</span><select id="s-vname"></select><button class="b" id="s-test">🔊 Test</button></div>
 <div class="fld"><span>Unlock all levels</span><input type="checkbox" id="s-unlock" ${S.unlockAll?'checked':''}></div>
 <div class="fld"><button class="b" id="s-full">⛶ Full screen</button><button class="b danger" id="s-reset">Reset all progress</button></div>
 <p class="note">Progress saves automatically in this browser on this computer. Tip: full screen (or F11) keeps little hands inside the game; Esc exits. The most natural voices are "Microsoft Aria/Jenny Online" in Edge or "Google US English" in Chrome.</p>
 <div class="fld"><button class="b ok" id="s-done">Done ✔</button></div></div>`);
 const sel=$('#s-vname');const fillV=()=>{const vs=englishVoices();sel.innerHTML=`<option value="">Automatic (best available)</option>`+vs.map(v=>`<option ${v.name===S.voiceName?'selected':''} value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');};fillV();
 if(HAS_TTS)try{speechSynthesis.addEventListener('voiceschanged',fillV,{once:true});}catch(e){}
 $('#s-name').addEventListener('input',e=>{S.name=e.target.value.slice(0,20);save();});
 $('#s-voice').addEventListener('change',e=>{S.voice=e.target.checked;save();});
 $('#s-sfx').addEventListener('change',e=>{S.sfx=e.target.checked;save();});
 $('#s-rate').addEventListener('input',e=>{S.rate=+e.target.value;$('#s-rate-v').textContent=S.rate;save();});
 sel.addEventListener('change',()=>{S.voiceName=sel.value;save();chooseVoice();});
 $('#s-test').addEventListener('click',()=>say(`Hi ${NM()}! This is how I sound. Let's learn together!`,null,false));
 $('#s-unlock').addEventListener('change',e=>{S.unlockAll=e.target.checked;save();});
 $('#s-full').addEventListener('click',()=>{try{const p=document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>{});}catch(e){}});
 $('#s-reset').addEventListener('click',()=>{if(confirm(`Reset all of ${NM()}'s stars and stickers? This cannot be undone.`)){S.stars={};S.stickers=[];save();showSettings();}});
 $('#s-done').addEventListener('click',()=>{if(!String(S.name).trim()){S.name='Kali';save();}showMap();});}

/* ================= GAME ENGINE ================= */
function startLevel(wi,li){const W=WORLDS[wi],L=W.levels[li];curWorld=wi;G={wi,li,W,L,round:0,total:L.rounds||5,mistakes:0,used:new Set(),lock:false};nextRound(true);}
function nextRound(first){if(!G)return;if(G.round>=G.total)return finishLevel();
 let r;for(let t=0;t<15;t++){r=G.L.gen();if(!G.used.has(String(r.key)))break;}
 G.used.add(String(r.key));G.cur=r;G.wrong=0;G.lock=false;renderGame(first);}
function dotsHTML(){let h='';for(let i=0;i<G.total;i++)h+=`<div class="dot ${i<G.round?'on':''}">${i<G.round?'★':''}</div>`;return h;}
function updateDots(){const d=$('.dots');if(d&&G)d.innerHTML=dotsHTML();}
function renderGame(first){showGuide(true);const r=G.cur;let body='';
 if(r.type==='choice')body=`<div class="show">${r.show||''}</div><div class="options">${r.options.map((o,i)=>`<button class="opt ${o.cls||''}" data-i="${i}" data-ok="${o.ok?1:0}">${o.html}</button>`).join('')}</div>`;
 else if(r.type==='tapcount'){const small=r.n>10;body=`<div class="counter" id="counter">&nbsp;</div><div class="countbox">${Array(r.n).fill(0).map((_,i)=>`<button class="cnt ${small?'small':''}" style="animation-delay:${i*.04}s;transform:rotate(${rnd(30)-15}deg)" data-i="${i}">${E(r.item[0])}</button>`).join('')}</div>`;}
 else if(r.type==='memory'){const cols=r.cards.length<=6?3:r.cards.length<=8?4:6;body=`<div class="mem" style="grid-template-columns:repeat(${cols},19vmin)">${r.cards.map((c,i)=>`<button class="card" data-i="${i}" data-v="${c[0]}" style="animation-delay:${i*.05}s"><span class="b emo">⭐</span><span class="f emo">${c[0]}</span></button>`).join('')}</div>`;}
 if(first||screen!=='game'){
   setScreen('game',`<div class="top"><button class="ibtn" id="back" aria-label="Back">${E('🏠')}</button><div class="dots">${dotsHTML()}</div><button class="ibtn speak" id="spk" aria-label="Hear it again">${E('🔊')}</button></div><div class="stage" id="stage">${body}</div>`);
   on('#back',()=>{sfx.tap();showWorld(curWorld);});
   on('#spk',()=>{if(G&&G.cur)say(G.cur.say);});
 }else{const st=$('#stage');const n=st.cloneNode(false);n.innerHTML=body;st.replaceWith(n);}
 updateDots();say(r.say);
 if(r.type==='choice')bindChoice(r);else if(r.type==='tapcount')bindCount(r);else bindMemory(r);}

function roundWon(el,text){if(!G)return;G.lock=true;G.round++;updateDots();sfx.good();cheer();burstAt(el,40);
 const g=G;say(text||pick(PRAISE),()=>{if(G===g&&screen==='game')setTimeout(()=>{if(G===g)nextRound();},250);});}

function bindChoice(r){on('#stage .opt',el=>{if(!G||G.lock||el.classList.contains('used'))return;const o=r.options[+el.dataset.i];
  if(o.ok){el.classList.add('right');roundWon(el,r.yes?pick(['Yes! ','Yay! ','Woo hoo! ','Great job! ','Super! '])+r.yes:null);}
  else{G.mistakes++;G.wrong++;sfx.bad();el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');setTimeout(()=>el.classList.add('used'),450);
    say((o.say?`That's ${o.say}. `:'')+pick(TRY));
    if(G.wrong>=2){const c=$('#stage .opt[data-ok="1"]');if(c)c.classList.add('hint');}}});}

function bindCount(r){let c=0;on('#stage .cnt',el=>{if(!G||G.lock||el.classList.contains('done'))return;c++;el.classList.add('done');el.dataset.n=c;sfx.count(c-1);
  const ct=$('#counter');if(ct){ct.textContent=c;ct.style.animation='none';void ct.offsetWidth;ct.style.animation='popin .3s';}
  burstAt(el,6);
  if(c===r.n){G.lock=true;say(String(c),null,false);const g=G;setTimeout(()=>{if(G===g)roundWon(ct||el,r.yes);},700);}else say(String(c),null,false);});}

function bindMemory(r){let open=[],matched=0,misses=0;on('#stage .card',el=>{if(!G||G.lock||el.classList.contains('up'))return;sfx.flip();el.classList.add('up');open.push(el);
  if(open.length===2){G.lock=true;const [a,b]=open;open=[];const g=G;
   if(a.dataset.v===b.dataset.v){setTimeout(()=>{if(G!==g)return;a.classList.add('matched');b.classList.add('matched');matched++;burstAt(b,18);
       const nm=(MEMPOOL.find(m=>m[0]===a.dataset.v)||['','friend'])[1];
       if(matched===r.pairs){G.mistakes+=Math.max(0,Math.ceil((misses-r.pairs)/2));roundWon(b,`You found them all, {name}!`);}
       else{sfx.sparkle();say(`${cap(nm)}! A match!`);G.lock=false;}},350);}
   else{misses++;setTimeout(()=>{if(G!==g)return;a.classList.remove('up');b.classList.remove('up');G.lock=false;},950);}}});}

function finishLevel(){const g=G;const m=g.mistakes;const stars=m===0?3:m<=2?2:1;const id=lid(g.wi,g.li);const prev=S.stars[id]||0;
 if(stars>prev)S.stars[id]=stars;let st=null;
 if(!prev){const avail=STICKERS.filter(s=>!hasSticker(s));if(avail.length){st=pick(avail);S.stickers.push(st[0]+'|'+st[1]);}}
 save();
 const hasNext=g.li+1<g.W.levels.length,openedNew=!prev&&hasNext&&!S.unlockAll,worldDone=!prev&&g.W.levels.every((_,li)=>starsOf(g.wi,li)>0);
 const ov=document.createElement('div');ov.className='overlay';
 ov.innerHTML=`<h2>Hooray, ${esc(NM())}!</h2><div class="bigstars">${[1,2,3].map(i=>`<span class="emo ${i<=stars?'':'off'}">⭐</span>`).join('')}</div>${st?`<div class="newstk">New sticker! <span class="emo">${st[0]}</span></div>`:''}<div class="btnrow"><button class="ibtn" id="o-again" aria-label="Play again">${E('🔁')}</button><button class="ibtn" id="o-map" aria-label="Levels">${E('🗺️')}</button>${hasNext?`<button class="ibtn go" id="o-next" aria-label="Next level">${E('▶️')}</button>`:''}</div>`;
 document.body.appendChild(ov);sfx.win();party();cheer();
 say(`Hooray, ${NM()}! You got ${stars} star${stars>1?'s':''}!`+(st?` And you won a new sticker: ${art(st[1])} ${st[1]}!`:'')+(openedNew?' A new level is open!':'')+(worldDone?` You finished the whole ${g.W.name} world! You are so smart!`:''),null,false);
 ov.querySelector('#o-again').addEventListener('click',()=>{sfx.pop();ov.remove();startLevel(g.wi,g.li);});
 ov.querySelector('#o-map').addEventListener('click',()=>{sfx.tap();ov.remove();showWorld(g.wi,true);});
 const nx=ov.querySelector('#o-next');if(nx)nx.addEventListener('click',()=>{sfx.pop();ov.remove();startLevel(g.wi,g.li+1);});
 G=null;}

document.addEventListener('contextmenu',e=>{if(screen!=='settings')e.preventDefault();});
document.addEventListener('pointerdown',()=>ac(),{once:true});
window.__kali={WORLDS,state:()=>S,startLevel,showMap,showWorld,showStickers,showSettings};
showStart();
</script>
</body>
</html>
