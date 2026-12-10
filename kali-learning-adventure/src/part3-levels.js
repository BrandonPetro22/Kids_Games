
/* ================= LEVEL GENERATORS ================= */
function letterOpt(l,ok,lower){return{html:`<span style="color:${lc(l)}">${lower?l.toLowerCase():l}</span>`,ok,say:`the letter ${l}`};}
function lettersWithDistinctSound(t,k){return sample(PH_L.filter(x=>x!==t&&PH[x]!==PH[t]),k);}
function numOpts(n,lo,hi,k=3){let pool=range(lo,hi).filter(x=>x!==n&&Math.abs(x-n)<=3);if(pool.length<k-1)pool=range(lo,hi).filter(x=>x!==n);return shuffle([n,...sample(pool,k-1)]).map(x=>({html:`<span style="color:${LCOL[x%LCOL.length]}">${x}</span>`,ok:x===n,say:String(x)}));}
const grpHTML=(e,n)=>Array(n).fill(E(e)).join('');
const colorOpt=(c,ok)=>({html:shapeSVG('blob',c.c),ok,say:c.n});
const shapeOpt=(s,c,ok)=>({html:shapeSVG(s,c.c),ok,say:`${art(c.n)} ${c.n} ${s}`});
const picOpt=(e,name,ok)=>({html:E(e),ok,say:`${art(name)} ${name}`});
const wordOpt=(w,ok)=>({html:w,ok,say:`the word ${w}`,cls:'txt'+(w.length>4?' long':'')});
const choice=o=>Object.assign({type:'choice'},o);
const wordShow=(w,blank=-1)=>`<div class="word">${w.split('').map((c,i)=>i===blank?'<span class="blank">?</span>':`<span style="color:${lc(c)}">${c}</span>`).join('')}</div>`;

/* Letters */
function genFindMatch(pool,k){const t=pick(pool);return choice({key:t,say:`This is the letter ${t}. Can you find another ${t}?`,show:`<div class="bigletter" style="color:${lc(t)}">${t}</div>`,options:shuffle([t,...sample(pool.filter(x=>x!==t),k-1)]).map(l=>letterOpt(l,l===t)),yes:`That's the letter ${t}!`});}
function genFindLetter(pool,k){const t=pick(pool);return choice({key:t,say:`Find the letter ${t}!`,show:`<div class="big-emo">${E('🔎')}</div>`,options:shuffle([t,...sample(pool.filter(x=>x!==t),k-1)]).map(l=>letterOpt(l,l===t)),yes:`You found ${t}!`});}
function genAisFor(){const t=pick(PIC_L),[e,w]=ABC[t];return choice({key:t,say:`${cap(w)}! ${t} is for ${w}. Find the letter ${t}!`,show:`<div class="big-emo">${E(e)}</div><div class="word"><span style="color:${lc(t)}">${t}</span>${w.slice(1)}</div>`,options:shuffle([t,...sample(UP.filter(x=>x!==t),2)]).map(l=>letterOpt(l,l===t)),yes:`${t} is for ${w}!`});}
function genLower(){const t=pick(UP);return choice({key:t,say:`This is big ${t}. Find little ${t}!`,show:`<div class="bigletter" style="color:${lc(t)}">${t}</div>`,options:shuffle([t,...sample(UP.filter(x=>x!==t),2)]).map(l=>letterOpt(l,l===t,true)),yes:`Big ${t}, little ${t}!`});}
function genPhonics(){const t=pick(PH_L),w=ABC[t][1];return choice({key:t,say:`Which letter says ${PH[t]}? ${PH[t]}, ${PH[t]}, ${w}!`,show:`<div class="big-emo">${E(ABC[t][0])}</div>`,options:shuffle([t,...lettersWithDistinctSound(t,2)]).map(l=>letterOpt(l,l===t)),yes:`${t} says ${PH[t]}, like ${w}!`});}

/* Reading */
function genPicWord(){const p=pick(WORDS);return choice({key:p[0],say:`This is ${art(p[0])} ${p[0]}. Find the word ${p[0]}!`,show:`<div class="big-emo">${E(p[1])}</div>`,options:shuffle([p[0],...sample(WORDS.filter(x=>x[0][0]!==p[0][0]),2).map(x=>x[0])]).map(w=>wordOpt(w,w===p[0])),yes:`That says ${p[0]}!`});}
function genFirstSound(){const p=pick(WORDS.filter(x=>PH[x[0][0].toUpperCase()])),t=p[0][0].toUpperCase();return choice({key:p[0],say:`${cap(p[0])}. ${PH[t]}, ${PH[t]}, ${p[0]}! What letter does ${p[0]} start with?`,show:`<div class="big-emo">${E(p[1])}</div>`,options:shuffle([t,...lettersWithDistinctSound(t,2)]).map(l=>letterOpt(l,l===t)),yes:`${cap(p[0])} starts with ${t}!`});}
function genSpellRead(){const p=pick(CVC);return choice({key:p[0],say:`Let's read it! ${p[0].toUpperCase().split('').join('... ')}... ${p[0]}! Which picture is ${p[0]}?`,show:wordShow(p[0]),options:shuffle([p,...sample(CVC.filter(x=>x!==p),2)]).map(x=>picOpt(x[1],x[0],x===p)),yes:`${p[0].toUpperCase().split('').join(', ')}. ${cap(p[0])}!`});}
function genMissing(){const p=pick(CVC),t=p[0][0].toUpperCase();return choice({key:p[0],say:`${cap(p[0])}! What letter is missing? ${PH[t]}... ${p[0]}.`,show:`<div class="mid-emo">${E(p[1])}</div>${wordShow(p[0],0)}`,options:shuffle([t,...lettersWithDistinctSound(t,2)]).map(l=>letterOpt(l,l===t,true)),yes:`${t}! ${cap(p[0])}!`});}
function genRhyme(){const gi=rnd(RHY.length),[a,b]=sample(RHY[gi],2);const others=sample(RHY.filter((_,i)=>i!==gi).map(x=>pick(x)),2);return choice({key:a[0],say:`Which one rhymes with ${a[0]}?`,show:`<div class="big-emo">${E(a[1])}</div>`,options:shuffle([b,...others]).map(x=>picOpt(x[1],x[0],x===b)),yes:`${cap(a[0])}, ${b[0]}! They rhyme!`});}
function genReadAlone(){const p=pick(WORDS.filter(x=>x[0].length<=4));return choice({key:p[0],say:`Can you read this word? Tap the picture that matches!`,show:wordShow(p[0]),options:shuffle([p,...sample(WORDS.filter(x=>x!==p),2)]).map(x=>picOpt(x[1],x[0],x===p)),yes:`The word says ${p[0]}! You read it, {name}!`});}
function genSight(lim){const pool=SIGHT.slice(0,lim),t=pick(pool);return choice({key:t,say:`Find the word... ${t}.`,show:`<div class="big-emo">${E('👀')}</div>`,options:shuffle([t,...sample(pool.filter(x=>x!==t),2)]).map(w=>wordOpt(w,w===t)),yes:`That word is ${t}!`});}

/* Counting */
function genTapCount(lo,hi){const n=lo+rnd(hi-lo+1),th=pick(THINGS);return{type:'tapcount',key:th[0]+n,n,item:th,say:`Let's count the ${th[2]}! Tap each one.`,yes:`${cap(NUMW[n])}! There ${n===1?'is':'are'} ${n} ${n===1?th[1]:th[2]}!`};}
function genHowMany(lo,hi){const n=lo+rnd(hi-lo+1),th=pick(THINGS);return choice({key:n,say:`How many ${th[2]}? Count them!`,show:`<div class="grp-show" style="font-size:${n>6?8:10}vmin">${grpHTML(th[0],n)}</div>`,options:numOpts(n,1,Math.max(hi,5)),yes:`${cap(NUMW[n])} ${n===1?th[1]:th[2]}!`});}
function genFindNum(lo,hi){const n=lo+rnd(hi-lo+1);return choice({key:n,say:`Find the number ${n}!`,show:`<div class="big-emo">${E('🔢')}</div>`,options:numOpts(n,lo,hi),yes:`That's ${n}!`});}
function genMore(hi){let a,b;do{a=1+rnd(hi);b=1+rnd(hi);}while(Math.abs(a-b)<(hi<=5?2:1));const th=pick(THINGS),m=Math.max(a,b),l=Math.min(a,b);return choice({key:a+'-'+b,say:`Which group has more ${th[2]}?`,show:'',options:[a,b].map(k=>({html:grpHTML(th[0],k),ok:k===m,say:`${k} ${k===1?th[1]:th[2]}`,cls:'grp'})),yes:`${cap(NUMW[m])} is more than ${l}!`});}
function genAdd(){const a=1+rnd(3),b=1+rnd(3),th=pick(THINGS),s=a+b;return choice({key:a+'+'+b,say:`${a} ${a===1?th[1]:th[2]}, and ${b} more. How many ${th[2]} all together?`,show:`<div class="grprow"><div class="grp-show" style="font-size:8vmin">${grpHTML(th[0],a)}</div><div class="plus">+</div><div class="grp-show" style="font-size:8vmin">${grpHTML(th[0],b)}</div></div>`,options:numOpts(s,1,7),yes:`${a} and ${b} makes ${s}!`});}

/* Shapes & colors */
function genColor(pool,k){const c=pick(pool);return choice({key:c.n,say:`Find ${c.n}!`,show:`<div class="big-emo">${E('🎨')}</div>`,options:shuffle([c,...sample(pool.filter(x=>x!==c),k-1)]).map(x=>colorOpt(x,x===c)),yes:`That's ${c.n}!`});}
function genShape(pool,k){const s=pick(pool),opts=shuffle([s,...sample(pool.filter(x=>x!==s),k-1)]),cols=sample(COLORS.slice(0,8),opts.length);return choice({key:s,say:`Find the ${s}!`,show:`<div class="big-emo">${E('🔍')}</div>`,options:opts.map((x,i)=>({html:shapeSVG(x,cols[i].c),ok:x===s,say:`${art(x)} ${x}`})),yes:`That's ${art(s)} ${s}!`});}
function genThingColor(){const t=pick(CTHINGS),c=COL(t[2]);const bad=COLORS.filter(x=>x.n!==c.n&&!(['black','white'].includes(c.n)&&['black','white'].includes(x.n)));return choice({key:t[1],say:`What color is the ${t[1]}?`,show:`<div class="big-emo">${E(t[0])}</div>`,options:shuffle([c,...sample(bad,2)]).map(x=>colorOpt(x,x===c)),yes:`The ${t[1]} is ${c.n}!`});}
function genColorShape(){const c=pick(BASIC4),s=pick(BASIC_SH),c2=pick(BASIC4.filter(x=>x!==c)),s2=pick(BASIC_SH.filter(x=>x!==s)),c3=pick(BASIC4.filter(x=>x!==c)),s3=pick(BASIC_SH.filter(x=>x!==s));return choice({key:c.n+s,say:`Find the ${c.n} ${s}!`,show:`<div class="big-emo">${E('🔍')}</div>`,options:shuffle([[s,c,1],[s,c2,0],[s2,c,0],[s3,c3,0]]).map(o=>shapeOpt(o[0],o[1],!!o[2])),yes:`The ${c.n} ${s}!`});}

/* Thinking */
function genSize(three){const p=pick(FUN);
 if(!three){const want=pick(['big','small']);return choice({key:p[0]+want,say:`Tap the ${want} ${p[1]}!`,show:'',options:shuffle([['big',21],['small',8]]).map(z=>({html:`<span class="emo" style="font-size:${z[1]}vmin">${p[0]}</span>`,ok:z[0]===want,say:`the ${z[0]} one`,cls:'sz'})),yes:`That's the ${want} ${p[1]}!`});}
 const want=pick(['biggest','smallest']);return choice({key:p[0]+want,say:`Tap the ${want} ${p[1]}!`,show:'',options:shuffle([['biggest',22],['middle',13],['smallest',6]]).map(z=>({html:`<span class="emo" style="font-size:${z[1]}vmin">${p[0]}</span>`,ok:z[0]===want,say:z[0]==='middle'?'the middle one':`the ${z[0]} one`,cls:'sz'})),yes:`That's the ${want} one!`});}
function genPattern(kinds){const kind=pick(kinds);let items;
 if(Math.random()<.35){const cs=sample(COLORS.slice(0,8),3),sh=pick(['circle','star','heart','square']);items=cs.map(c=>({h:shapeSVG(sh,c.c),n:c.n}));}
 else items=sample(FUN,3).map(f=>({h:E(f[0]),n:f[1]}));
 const pat={AB:[0,1],ABC:[0,1,2],AAB:[0,0,1],ABB:[0,1,1]}[kind];const seq=[];for(let i=0;i<6;i++)seq.push(pat[i%pat.length]);const ans=seq.pop();
 return choice({key:kind+items[0].n,say:`${seq.map(i=>items[i].n).join(', ')}... What comes next?`,show:`<div class="seq">${seq.map((i,k)=>`<div class="cell" style="animation-delay:${k*.08}s">${items[i].h}</div>`).join('')}<div class="cell q">?</div></div>`,options:shuffle([0,1,2]).map(i=>({html:items[i].h,ok:i===ans,say:items[i].n})),yes:`${seq.map(i=>items[i].n).concat(items[ans].n).join(', ')}!`});}
function genSort(){const [k1,k2]=sample(Object.keys(CATS),2),home=pick([k1,k2]),it=pick(CATS[home].items);
 return choice({key:it[1],say:`Where does the ${it[1]} go? With the ${CATS[k1].n}, or with the ${CATS[k2].n}?`,show:`<div class="big-emo">${E(it[0])}</div>`,options:[k1,k2].map(k=>({html:`<div class="bk">${E('🧺')}</div><div>${sample(CATS[k].items.filter(x=>x[1]!==it[1]&&x[0]!==it[0]),3).map(x=>E(x[0])).join('')}</div>`,ok:k===home,say:`the ${CATS[k].n}`,cls:'basket'})),yes:`The ${it[1]} is ${CATS[home].one}!`});}
function genOdd(){const [k1,k2]=sample(Object.keys(CATS),2),three=sample(CATS[k1].items,3),odd=pick(CATS[k2].items.filter(x=>!three.some(y=>y[0]===x[0])));return choice({key:odd[1],say:`Which one does not belong?`,show:`<div class="big-emo" style="font-size:13vmin">${E('🤔')}</div>`,options:shuffle([odd,...three]).map(x=>picOpt(x[0],x[1],x===odd)),yes:`The ${odd[1]} is not ${CATS[k1].one}!`});}
function genMemory(pairs){const pool=sample(MEMPOOL,pairs);return{type:'memory',key:'m'+Math.random(),pairs,cards:shuffle([...pool,...pool]),say:`Find the matching pairs! Tap two cards.`};}

/* ================= WORLDS & LEVELS ================= */
const WORLDS=[
 {id:'letters',name:'Letters',ico:'🔤',color:'linear-gradient(160deg,#ff8ac0,#ff4f9a)',levels:[
   {ico:'👀',gen:()=>genFindMatch(UP.slice(0,6),3),about:'Match letters A–F'},
   {ico:'🔎',gen:()=>genFindLetter(UP.slice(0,10),3),about:'Find letters A–J'},
   {ico:'🍎',gen:genAisFor,about:'A is for Apple'},
   {ico:'🔤',gen:()=>genFindLetter(UP,3),about:'Find any letter A–Z'},
   {ico:'Aa',gen:genLower,about:'Big and little letters'},
   {ico:'👂',gen:genPhonics,about:'Letter sounds (phonics)'},
   {ico:'🏆',gen:()=>genFindLetter(UP,4),about:'Letter champion (4 choices)'}]},
 {id:'reading',name:'Reading',ico:'📖',color:'linear-gradient(160deg,#a78bff,#7b5cff)',levels:[
   {ico:'🐱',gen:genPicWord,about:'Picture to word'},
   {ico:'🐶',gen:genFirstSound,about:'First sounds'},
   {ico:'🔊',gen:genSpellRead,about:'Spell and read: cat, dog, sun'},
   {ico:'❓',gen:genMissing,about:'Missing first letter'},
   {ico:'🎵',gen:genRhyme,about:'Rhyming words'},
   {ico:'📖',gen:genReadAlone,about:'Read it yourself'},
   {ico:'👁️',gen:()=>genSight(12),about:'Sight words 1'},
   {ico:'🌟',gen:()=>genSight(24),about:'Sight words 2'}]},
 {id:'counting',name:'Counting',ico:'🔢',color:'linear-gradient(160deg,#ffc04d,#ff8f1c)',levels:[
   {ico:'👆',gen:()=>genTapCount(1,5),rounds:4,about:'Tap and count to 5'},
   {ico:'🍎',gen:()=>genHowMany(1,5),about:'How many? (1–5)'},
   {ico:'🔢',gen:()=>genFindNum(1,10),about:'Find numbers 1–10'},
   {ico:'🎈',gen:()=>genTapCount(5,10),rounds:4,about:'Tap and count to 10'},
   {ico:'🐞',gen:()=>genHowMany(3,10),about:'How many? (to 10)'},
   {ico:'⚖️',gen:()=>genMore(5),about:'Which has more? (to 5)'},
   {ico:'🐝',gen:()=>genTapCount(11,20),rounds:3,about:'Tap and count to 20'},
   {ico:'🔟',gen:()=>genFindNum(10,20),about:'Find numbers 10–20'},
   {ico:'🧺',gen:()=>genMore(10),about:'Which has more? (to 10)'},
   {ico:'➕',gen:genAdd,about:'Adding together'}]},
 {id:'shapes',name:'Shapes & Colors',ico:'🎨',color:'linear-gradient(160deg,#4fe0c8,#16a99a)',levels:[
   {ico:'🔴',gen:()=>genColor(BASIC4,3),about:'Red, blue, yellow, green'},
   {ico:'🔺',gen:()=>genShape(BASIC_SH.slice(0,3),3),about:'Circle, square, triangle'},
   {ico:'🌈',gen:()=>genColor(COLORS,4),about:'All the colors'},
   {ico:'⭐',gen:()=>genShape(BASIC_SH,3),about:'Stars and hearts too'},
   {ico:'🍌',gen:genThingColor,about:'What color is it?'},
   {ico:'🔷',gen:()=>genShape(SHAPES,4),about:'All the shapes'},
   {ico:'🎨',gen:genColorShape,about:'Color + shape'}]},
 {id:'smart',name:'Thinking',ico:'🧠',color:'linear-gradient(160deg,#6fb1ff,#3a6bff)',levels:[
   {ico:'🐘',gen:()=>genSize(false),about:'Big and small'},
   {ico:'🃏',gen:()=>genMemory(3),rounds:2,about:'Memory: 3 pairs'},
   {ico:'🔁',gen:()=>genPattern(['AB']),about:'What comes next? (AB)'},
   {ico:'🧺',gen:genSort,about:'Sorting baskets'},
   {ico:'🐻',gen:()=>genMemory(4),rounds:2,about:'Memory: 4 pairs'},
   {ico:'🤔',gen:genOdd,about:'Which does not belong?'},
   {ico:'🔂',gen:()=>genPattern(['ABC','AAB','ABB']),about:'Trickier patterns'},
   {ico:'📏',gen:()=>genSize(true),about:'Biggest and smallest'},
   {ico:'🦄',gen:()=>genMemory(6),rounds:1,about:'Memory: 6 pairs'}]}
];
const lid=(wi,li)=>WORLDS[wi].id+'-'+li;
const starsOf=(wi,li)=>S.stars[lid(wi,li)]||0;
const unlocked=(wi,li)=>S.unlockAll||li===0||starsOf(wi,li-1)>0;
const worldStars=wi=>WORLDS[wi].levels.reduce((a,_,li)=>a+starsOf(wi,li),0);
const totalStars=()=>WORLDS.reduce((a,_,wi)=>a+worldStars(wi),0);
const hasSticker=s=>S.stickers.includes(s[0]+'|'+s[1]);
