<script>
'use strict';
/* ================= STATE ================= */
const KEY='kaliLearningGame.v1';
const DEF={name:'Kali',sfx:true,voice:true,rate:0.9,voiceName:'',unlockAll:false,stars:{},stickers:[],plays:0};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null')||{};return Object.assign({},DEF,s,{stars:Object.assign({},s.stars||{}),stickers:(s.stickers||[]).slice()});}catch(e){return JSON.parse(JSON.stringify(DEF));}}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const NM=()=>(S.name||'').trim()||'friend';

/* ================= HELPERS ================= */
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const sample=(a,k)=>shuffle(a).slice(0,k);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const art=w=>/^[aeiou]/i.test(w)?'an':'a';
const range=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r;};
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const app=document.getElementById('app');
const E=s=>`<span class="emo">${s}</span>`;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

/* ================= DATA ================= */
const UP='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LCOL=['#e53935','#fb8c00','#e6a100','#43a047','#1e88e5','#8e24aa','#ec407a','#00897b'];
const lc=l=>LCOL[(String(l).toUpperCase().charCodeAt(0)-65+LCOL.length*4)%LCOL.length];
const ABC={A:['🍎','apple'],B:['🐻','bear'],C:['🐱','cat'],D:['🐶','dog'],E:['🥚','egg'],F:['🐟','fish'],G:['🍇','grapes'],H:['🎩','hat'],I:['🐛','insect'],J:['🧃','juice'],K:['🪁','kite'],L:['🦁','lion'],M:['🌙','moon'],N:['👃','nose'],O:['🐙','octopus'],P:['🐷','pig'],Q:['👸','queen'],R:['🌈','rainbow'],S:['☀️','sun'],T:['🌳','tree'],U:['☂️','umbrella'],V:['🎻','violin'],W:['🐳','whale'],X:['🦊','fox'],Y:['🪀','yo-yo'],Z:['🦓','zebra']};
const PIC_L=UP.filter(l=>l!=='X');
const PH={A:'ah',B:'buh',C:'kuh',D:'duh',E:'eh',F:'fff',G:'guh',H:'huh',I:'ih',J:'juh',K:'kuh',L:'lll',M:'mmm',N:'nnn',O:'aw',P:'puh',R:'rrr',S:'sss',T:'tuh',U:'uh',V:'vvv',W:'wuh',Y:'yuh',Z:'zzz'};
const PH_L=Object.keys(PH);
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const WORDS=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['pig','🐷'],['bus','🚌'],['hat','🎩'],['bed','🛏️'],['cup','☕'],['box','📦'],['fox','🦊'],['hen','🐔'],['bug','🐛'],['bat','🦇'],['jet','✈️'],['van','🚐'],['web','🕸️'],['pen','🖊️'],['map','🗺️'],['rat','🐀'],['cow','🐮'],['bee','🐝'],['car','🚗'],['egg','🥚'],['ant','🐜'],['pie','🥧'],['key','🔑'],['ball','⚽'],['fish','🐟'],['frog','🐸'],['cake','🎂'],['star','⭐'],['moon','🌙'],['duck','🦆'],['bear','🐻'],['tree','🌳'],['milk','🥛'],['sock','🧦'],['boat','⛵']];
const CVC=['cat','dog','sun','pig','bus','hat','bed','cup','box','fox','hen','bug','bat','jet','van','web','pen','map','rat'].map(w=>WORDS.find(x=>x[0]===w));
const RHY=[[['cat','🐱'],['hat','🎩'],['bat','🦇'],['rat','🐀']],[['dog','🐶'],['frog','🐸']],[['bee','🐝'],['tree','🌳'],['key','🔑']],[['car','🚗'],['star','⭐']],[['mouse','🐭'],['house','🏠']],[['cake','🎂'],['snake','🐍']],[['moon','🌙'],['spoon','🥄']],[['fox','🦊'],['box','📦'],['socks','🧦']],[['goat','🐐'],['boat','⛵'],['coat','🧥']],[['bear','🐻'],['pear','🍐'],['chair','🪑']],[['king','🤴'],['ring','💍']],[['bed','🛏️'],['bread','🍞']],[['fish','🐟'],['dish','🍽️']]];
const SIGHT=['the','a','I','is','see','my','go','and','to','we','me','it','in','up','can','like','you','look','no','yes','big','mom','dad','play'];
const THINGS=[['🍎','apple','apples'],['🍌','banana','bananas'],['⭐','star','stars'],['🐞','ladybug','ladybugs'],['🐟','fish','fish'],['🦆','duck','ducks'],['🎈','balloon','balloons'],['🍪','cookie','cookies'],['🌸','flower','flowers'],['🚗','car','cars'],['🐸','frog','frogs'],['🍓','strawberry','strawberries'],['⚽','ball','balls'],['🐝','bee','bees'],['🧁','cupcake','cupcakes'],['🦋','butterfly','butterflies'],['🐥','chick','chicks'],['🍩','donut','donuts']];
const COLORS=[{n:'red',c:'#e53935'},{n:'blue',c:'#1e88e5'},{n:'yellow',c:'#fdd835'},{n:'green',c:'#43a047'},{n:'orange',c:'#fb8c00'},{n:'purple',c:'#8e24aa'},{n:'pink',c:'#f48fb1'},{n:'brown',c:'#795548'},{n:'black',c:'#212121'},{n:'white',c:'#ffffff'}];
const BASIC4=COLORS.slice(0,4);
const COL=n=>COLORS.find(c=>c.n===n);
const CTHINGS=[['🍌','banana','yellow'],['🍎','apple','red'],['🐸','frog','green'],['🍓','strawberry','red'],['🍊','orange','orange'],['🍇','grapes','purple'],['🥕','carrot','orange'],['🐷','pig','pink'],['🐻','bear','brown'],['⛄','snowman','white'],['🌽','corn','yellow'],['🥦','broccoli','green'],['🍆','eggplant','purple'],['🐳','whale','blue'],['🍫','chocolate','brown'],['🦩','flamingo','pink'],['💧','water drop','blue'],['🍅','tomato','red'],['🐥','chick','yellow'],['🎱','pool ball','black']];
const SHAPES=['circle','square','triangle','star','heart','rectangle','oval','diamond'];
const BASIC_SH=SHAPES.slice(0,5);
const CATS={
 animal:{n:'animals',one:'an animal',items:[['🐶','dog'],['🐱','cat'],['🐮','cow'],['🐷','pig'],['🐸','frog'],['🐵','monkey'],['🦁','lion'],['🐰','bunny'],['🐻','bear'],['🐔','chicken'],['🐘','elephant'],['🦒','giraffe']]},
 food:{n:'food',one:'a food',items:[['🍎','apple'],['🍌','banana'],['🍕','pizza'],['🍪','cookie'],['🥕','carrot'],['🍇','grapes'],['🧀','cheese'],['🍓','strawberry'],['🍉','watermelon'],['🍞','bread'],['🌽','corn'],['🍩','donut']]},
 go:{n:'things that go',one:'something that goes',items:[['🚗','car'],['🚌','bus'],['🚒','fire truck'],['🚂','train'],['✈️','airplane'],['🚲','bike'],['🚜','tractor'],['🚀','rocket'],['⛵','boat'],['🚁','helicopter']]},
 wear:{n:'clothes',one:'something to wear',items:[['👕','shirt'],['👖','pants'],['🧦','socks'],['👟','shoe'],['🎩','hat'],['🧢','cap'],['👗','dress'],['🧤','mittens'],['🧥','coat']]}
};
const FUN=[['🐶','puppy'],['🐱','kitty'],['🍎','apple'],['⭐','star'],['🌸','flower'],['🚗','car'],['🐸','frog'],['🎈','balloon'],['🍌','banana'],['🐟','fish'],['🦋','butterfly'],['🍓','strawberry'],['⚽','ball'],['🐥','chick'],['🌙','moon'],['🍪','cookie']];
const MEMPOOL=[['🐶','puppy'],['🐱','kitty'],['🐰','bunny'],['🐻','bear'],['🐼','panda'],['🦁','lion'],['🐸','frog'],['🐵','monkey'],['🦄','unicorn'],['🐷','pig'],['🐮','cow'],['🐥','chick'],['🦋','butterfly'],['🐢','turtle'],['🐙','octopus'],['🦒','giraffe']];
const STICKERS=[['🦄','unicorn'],['🐶','puppy'],['🐱','kitty'],['🦋','butterfly'],['🌈','rainbow'],['🐬','dolphin'],['🦁','lion'],['🐼','panda'],['🐨','koala'],['🦊','fox'],['🐰','bunny'],['🐸','frog'],['🐢','turtle'],['🐙','octopus'],['🦒','giraffe'],['🐘','elephant'],['🦓','zebra'],['🐧','penguin'],['🦉','owl'],['🐝','bee'],['🐞','ladybug'],['🌻','sunflower'],['🌸','flower'],['🍓','strawberry'],['🍦','ice cream'],['🧁','cupcake'],['🍩','donut'],['🎈','balloon'],['🎀','bow'],['👑','crown'],['💎','diamond'],['🚀','rocket'],['🚂','train'],['🎠','carousel horse'],['🧸','teddy bear'],['🪁','kite'],['🌟','shining star'],['🍭','lollipop'],['🐳','whale'],['🦖','dinosaur'],['🐠','tropical fish'],['🐹','hamster'],['🦩','flamingo'],['🎂','birthday cake'],['🏰','castle'],['🐞','lucky ladybug']];
const PRAISE=['Great job, {name}!','You did it!','Awesome!','Super smart!','Yay! That\'s right!','Wonderful!','High five, {name}!','Woo hoo!','Amazing!','You\'re a star, {name}!','Perfect!','Hooray!'];
const TRY=['Try again!','Oops! Try again.','Almost! Try again.','Hmm, let\'s try again.','Good try! Try another one.'];

/* ================= SVG ART ================= */
function starPts(cx,cy,R,r,n=5){let p=[];for(let i=0;i<n*2;i++){const a=Math.PI/n*i-Math.PI/2,rr=i%2?r:R;p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1));}return p.join(' ');}
function shapeSVG(shape,color){
  const st=`fill="${color}" stroke="${color==='#ffffff'?'#666':'rgba(0,0,0,.25)'}" stroke-width="3" stroke-linejoin="round"`;
  const shine=`fill="rgba(255,255,255,.35)"`;
  let b='';
  switch(shape){
    case 'circle':b=`<circle cx="50" cy="50" r="42" ${st}/><ellipse cx="36" cy="33" rx="11" ry="7" ${shine}/>`;break;
    case 'square':b=`<rect x="10" y="10" width="80" height="80" rx="5" ${st}/><rect x="18" y="18" width="22" height="9" rx="4" ${shine}/>`;break;
    case 'triangle':b=`<polygon points="50,7 95,90 5,90" ${st}/><ellipse cx="42" cy="45" rx="6" ry="10" ${shine}/>`;break;
    case 'star':b=`<polygon points="${starPts(50,53,47,20)}" ${st}/><ellipse cx="42" cy="40" rx="6" ry="4" ${shine}/>`;break;
    case 'heart':b=`<path d="M50 90 C22 68 5 52 5 31 C5 15 17 6 29 6 C39 6 46 12 50 21 C54 12 61 6 71 6 C83 6 95 15 95 31 C95 52 78 68 50 90 Z" ${st}/><ellipse cx="27" cy="25" rx="9" ry="6" ${shine}/>`;break;
    case 'rectangle':b=`<rect x="3" y="25" width="94" height="50" rx="5" ${st}/><rect x="10" y="32" width="26" height="8" rx="4" ${shine}/>`;break;
    case 'oval':b=`<ellipse cx="50" cy="50" rx="46" ry="29" ${st}/><ellipse cx="30" cy="38" rx="12" ry="6" ${shine}/>`;break;
    case 'diamond':b=`<polygon points="50,4 90,50 50,96 10,50" ${st}/><ellipse cx="40" cy="36" rx="5" ry="9" ${shine}/>`;break;
    case 'blob':b=`<path d="M50 8 C66 6 80 14 86 28 C96 40 94 58 86 70 C78 86 62 94 46 92 C30 92 14 82 10 66 C4 50 8 30 22 18 C30 11 40 9 50 8 Z" ${st}/><ellipse cx="34" cy="32" rx="10" ry="6" ${shine}/>`;break;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
}
const OWL=`<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg"><g class="body">
<ellipse cx="50" cy="105" rx="26" ry="4" fill="rgba(0,0,0,.15)"/>
<path class="wingL" d="M24 52 C8 60 10 86 26 92 C30 80 30 66 28 56Z" fill="#7e57c2"/>
<path class="wingR" d="M76 52 C92 60 90 86 74 92 C70 80 70 66 72 56Z" fill="#7e57c2"/>
<path d="M20 30 L24 8 L38 22 Q50 18 62 22 L76 8 L80 30 C90 50 86 92 50 100 C14 92 10 50 20 30Z" fill="#9575cd"/>
<ellipse cx="50" cy="74" rx="21" ry="22" fill="#ede7f6"/>
<path d="M38 66 q4 3 8 0 M54 66 q4 3 8 0 M44 78 q4 3 8 0 M38 88 q4 3 8 0 M54 88 q4 3 8 0" stroke="#b39ddb" stroke-width="2" fill="none"/>
<circle cx="36" cy="40" r="14" fill="#fff"/><circle cx="64" cy="40" r="14" fill="#fff"/>
<circle cx="38" cy="41" r="7.5" fill="#2d1b4e"/><circle cx="62" cy="41" r="7.5" fill="#2d1b4e"/>
<circle cx="40.5" cy="38" r="2.6" fill="#fff"/><circle cx="64.5" cy="38" r="2.6" fill="#fff"/>
<circle class="lid" cx="36" cy="40" r="14.5" fill="#9575cd"/><circle class="lid" cx="64" cy="40" r="14.5" fill="#9575cd"/>
<ellipse cx="24" cy="54" rx="5" ry="3" fill="#f48fb1" opacity=".7"/><ellipse cx="76" cy="54" rx="5" ry="3" fill="#f48fb1" opacity=".7"/>
<path d="M44 52 L56 52 L50 59Z" fill="#ffb300"/>
<path class="beak-low" d="M46.5 58 L53.5 58 L50 63Z" fill="#ff8f00"/>
<path d="M36 100 l-4 5 M40 100 l0 6 M44 100 l4 5 M56 100 l-4 5 M60 100 l0 6 M64 100 l4 5" stroke="#ffb300" stroke-width="3" stroke-linecap="round"/>
<path d="M32 12 Q50 -4 68 12 L64 17 Q50 7 36 17Z" fill="#ff4f9a"/><circle cx="50" cy="3" r="4.5" fill="#ffd23f"/>
</g></svg>`;
const guideEl=document.getElementById('guide'),bubbleEl=document.getElementById('bubble');
guideEl.innerHTML=OWL;
function cheer(){guideEl.classList.remove('cheer');void guideEl.offsetWidth;guideEl.classList.add('cheer');}
let bubbleT=0;
function bubble(t){clearTimeout(bubbleT);if(!t||guideEl.style.display==='none'){bubbleEl.classList.remove('on');return;}bubbleEl.textContent=t;bubbleEl.classList.add('on');bubbleT=setTimeout(()=>bubbleEl.classList.remove('on'),Math.max(2800,t.length*90));}
function showGuide(on){guideEl.style.display=on?'':'none';if(!on)bubble('');}

(function(){const sc=document.getElementById('scene');for(let i=0;i<5;i++){const w=document.createElement('div');w.style.cssText=`position:absolute;left:0;top:${4+i*8+rnd(4)}vh;transform:scale(${(0.6+Math.random()*.7).toFixed(2)})`;const c=document.createElement('div');c.className='cloud';const d=45+rnd(40);c.style.animationDuration=d+'s';c.style.animationDelay=(-rnd(d))+'s';w.appendChild(c);sc.appendChild(w);}})();

/* ================= AUDIO (WebAudio, no files) ================= */
let AC=null;
function ac(){try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}if(AC.state==='suspended')AC.resume();}catch(e){return null;}return AC;}
function tone(f,d=.15,type='sine',delay=0,vol=.18,f2){if(!S.sfx)return;const c=ac();if(!c)return;try{const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
const scaleF=i=>261.63*Math.pow(2,(Math.floor(i/7)*12+[0,2,4,5,7,9,11][i%7])/12);
const sfx={
 tap(){tone(660,.08,'triangle',0,.12);},
 good(){[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',i*.08,.17));tone(1568,.3,'sine',.32,.06);},
 bad(){tone(330,.28,'sine',0,.14,220);},
 count(i){tone(scaleF(i),.22,'triangle',0,.17);tone(scaleF(i)*2,.12,'sine',0,.04);},
 flip(){tone(900,.07,'sine',0,.08,1300);},
 pop(){tone(400,.12,'sine',0,.15,900);},
 lock(){tone(200,.15,'square',0,.05);tone(160,.15,'square',.12,.05);},
 win(){[523,659,784,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',i*.12,.18));[1047,1319,1568].forEach(f=>tone(f,.8,'sine',.75,.07));},
 sparkle(){for(let i=0;i<6;i++)tone(1200+rnd(1200),.1,'sine',i*.05,.05);}
};

/* ================= SPEECH (Web Speech API) ================= */
let VOICE=null,sayId=0;
const HAS_TTS='speechSynthesis' in window;
function englishVoices(){if(!HAS_TTS)return[];try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));}catch(e){return[];}}
function chooseVoice(){if(!HAS_TTS)return;const vs=englishVoices();if(!vs.length)return;let v=null;if(S.voiceName)v=vs.find(x=>x.name===S.voiceName);
 if(!v){for(const p of['Aria','Jenny','Ana Online','Samantha','Google US English','Zira','Karen','Libby','Sonia','Google UK English Female','Moira','Tessa']){v=vs.find(x=>x.name.includes(p));if(v)break;}}
 VOICE=v||vs.find(x=>/en[-_]US/i.test(x.lang))||vs[0];}
if(HAS_TTS){chooseVoice();try{speechSynthesis.addEventListener('voiceschanged',chooseVoice);}catch(e){}}
function fill(t){return String(t).replace(/\{name\}/g,NM());}
/* speak; then call cb exactly once (on end, or after a safe timeout) */
function say(text,cb,showBubble=true){
  const id=++sayId;text=fill(text);let done=false;
  const fin=()=>{if(done)return;done=true;if(id===sayId)guideEl.classList.remove('talk');if(cb)cb();};
  if(showBubble&&typeof screen!=='undefined'&&screen!=='game')bubble(text);else bubble('');
  const est=Math.min(9000,700+text.length*75/(S.rate||1));
  guideEl.classList.add('talk');
  if(!S.voice||!HAS_TTS){setTimeout(()=>{if(id===sayId)guideEl.classList.remove('talk');},Math.min(1800,est));setTimeout(fin,cb?Math.min(1500,est*.5):0);return;}
  try{speechSynthesis.cancel();}catch(e){}
  setTimeout(()=>{
    if(id!==sayId){fin();return;}
    try{const u=new SpeechSynthesisUtterance(text);if(VOICE){u.voice=VOICE;u.lang=VOICE.lang;}else u.lang='en-US';
      u.rate=S.rate||.9;u.pitch=1.12;u.volume=1;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);}catch(e){fin();}
  },60);
  setTimeout(fin,est+1500);
}
function shutUp(){sayId++;try{if(HAS_TTS)speechSynthesis.cancel();}catch(e){}guideEl.classList.remove('talk');}

/* ================= CONFETTI ================= */
const fx=document.getElementById('fx'),ctx=fx.getContext('2d');let parts=[],fxOn=false;
function rs(){const d=window.devicePixelRatio||1;fx.width=innerWidth*d;fx.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);}rs();addEventListener('resize',rs);
const CONF=['#ff4f9a','#ffd23f','#16c172','#3a86ff','#ff9f1c','#8e6cff','#2ec4b6'];
function drawStar(s){ctx.beginPath();for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,r=i%2?s*.45:s;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();}
function burst(x,y,n=40,power=1){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(3+Math.random()*9)*power;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5*power,life:70+rnd(50),c:pick(CONF),s:5+rnd(8),r:Math.random()*6,vr:(Math.random()-.5)*.35,star:Math.random()<.35});}if(!fxOn){fxOn=true;requestAnimationFrame(tick);}}
function tick(){ctx.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>p.life-->0&&p.y<innerHeight+40);
 for(const p of parts){p.vy+=.32;p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=Math.min(1,p.life/25);ctx.fillStyle=p.c;if(p.star)drawStar(p.s);else ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);ctx.restore();}
 if(parts.length)requestAnimationFrame(tick);else{fxOn=false;ctx.clearRect(0,0,innerWidth,innerHeight);}}
function burstAt(el,n=36){if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,n);}
function party(){for(let i=0;i<8;i++)setTimeout(()=>burst(innerWidth*(.1+Math.random()*.8),innerHeight*(.15+Math.random()*.3),45,1.2),i*170);}
