// Smoke tests for index.html. Run: node tests/planner.test.js  (needs jsdom: npm i jsdom)
const fs=require('fs'),path=require('path');
const {JSDOM}=require(process.env.JSDOM_PATH||'jsdom');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function page(store,hash){
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/'+(hash||''),
    beforeParse(w){w.CSS={escape:s=>String(s).replace(/["\\]/g,'\\$&')};w.console.error=e=>{fails++;console.log('PAGE ERROR',e)};
      if(!w.TextEncoder){w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder}
      if(store)w.localStorage.setItem('yae-planner-v1',JSON.stringify(store))}});
  dom.window.addEventListener('error',e=>{fails++;console.log('PAGE ERROR',e.message)});
  await wait(300);return dom.window;
}
const txt=(w,id)=>w.document.getElementById(id).textContent;
const click=(w,el)=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const check=(w,el)=>{el.checked=!el.checked;el.dispatchEvent(new w.Event('change',{bubbles:true}))};
const skill=(w,n)=>+w.document.querySelector(`[data-v="${n}"]`).value;
(async()=>{
  let w=await page();const d=w.document;
  ok(d.querySelectorAll('#skills .card').length===26,'26 skill cards');
  ok(d.querySelectorAll('#traits .chip').length===24,'24 traits');
  ok(d.querySelector('[data-rules="y"]').getAttribute('aria-pressed')==='true'&&d.querySelector('.seg button').dataset.rules==='y','You Are Exceptional rules are first and the default');
  ok(d.querySelectorAll('#bgs .chip').length===50,'50 backgrounds in YAE rules');
  ok(skill(w,'Artillery')===3,'Artillery starts at 2xSTR+LCK = 3');
  ok(skill(w,'Gambling')===1,'Gambling starts at Luck = 1');
  // raise STR by 4 at creation
  for(let i=0;i<4;i++)click(w,d.querySelector('[data-k="S"][data-ad="c"][data-s="1"]'));
  ok(skill(w,'Artillery')===11&&skill(w,'Weaponry')===11,'STR 5 -> STR skills 11');
  // SPECIAL strip in the sticky bar
  const sbar=d.getElementById('sbar');
  ok(sbar.textContent.includes('STR5')&&sbar.textContent.includes('LCK1'),'SPECIAL strip shows current attributes');
  ok(sbar.hidden,'SPECIAL strip hidden while the S.P.E.C.I.A.L. section is on screen');
  const specEl=d.getElementById('spec'),bandEl=d.querySelector('.bar .band');
  Object.defineProperty(bandEl,'offsetHeight',{configurable:true,get:()=>60});
  specEl.getBoundingClientRect=()=>({top:-400,bottom:-20,left:0,right:0,width:0,height:380});
  w.dispatchEvent(new w.Event('scroll'));await wait(50);
  ok(!sbar.hidden,'SPECIAL strip shows after the section scrolls off');
  specEl.getBoundingClientRect=()=>({top:200,bottom:600,left:0,right:0,width:0,height:400});
  w.dispatchEvent(new w.Event('scroll'));await wait(50);
  ok(sbar.hidden,'SPECIAL strip hides again when the section comes back');
  // tag (YAE +20)
  click(w,d.querySelector('[data-tag="Artillery"]'));
  ok(skill(w,'Artillery')===31,'tag adds 20 under YAE');
  // level 5: skill pts = 4*(10+INT 1)=44, perk points = 4+1 = 5
  for(let i=0;i<4;i++)click(w,d.getElementById('lvUp'));
  ok(txt(w,'ptsLeft')==='44','44 skill points at level 5 with INT 1');
  ok(txt(w,'ppLeft')==='5','5 perk points at level 5');
  ok(txt(w,'perLvl')==='11','top bar shows 11 skill points per level (10 + INT 1)');
  // training rank costs a perk point
  click(w,d.querySelector('[data-k="I"][data-ad="l"][data-s="1"]'));
  ok(txt(w,'ppLeft')==='4','training rank costs a perk point');
  ok(skill(w,'Medicine')===5,'INT training raises INT skills: Medicine = 2xINT(2)+LCK(1) = 5');
  // skill points are not retroactive
  ok(txt(w,'ptsLeft')==='44','INT rank taken at level 5 does not pay back levels 2-5');
  ok(txt(w,'perLvl')==='12','next level-up pays 10 + INT 2 = 12');
  const tl=d.querySelector('[data-tl="0"]');ok(tl&&tl.value==='5','INT rank records level 5');
  tl.value='2';tl.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(txt(w,'ptsLeft')==='47','INT rank taken at level 2 counts from the level-up to 3: 11 + 3x12 = 47');
  check(w,d.querySelector('[data-id="General::Educated"]'));
  ok(txt(w,'ptsLeft')==='47'&&txt(w,'perLvl')==='15','Educated taken at level 5 only adds to the next level-up');
  const ed=d.querySelector('[data-edu]');ed.value='3';ed.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(txt(w,'ptsLeft')==='53','Educated taken at level 3 adds 3 for level-ups 4 and 5');
  ed.value='5';ed.dispatchEvent(new w.Event('change',{bubbles:true}));
  check(w,d.querySelector('[data-id="General::Educated"]'));
  // You're SPECIAL! book
  const book=k=>d.querySelector(`[data-book="${k}"]`);
  check(w,book('I'));
  ok(skill(w,'Medicine')===7&&txt(w,'ppLeft')==='4','book on INT: Medicine 2xINT(3)+LCK(1) = 7, costs no perk point');
  ok(txt(w,'ptsLeft')==='47'&&txt(w,'perLvl')==='13','book read at level 5 only counts from the next level-up');
  const bl=d.querySelector('[data-bookl]');bl.value='2';bl.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(txt(w,'ptsLeft')==='50','book read at level 2 adds 1 to level-ups 3-5');
  check(w,book('P'));
  ok(!book('I').checked&&book('P').checked&&skill(w,'Medicine')===5,'only one attribute can have the book');
  const pc=d.querySelector('[data-k="P"][data-af="c"]');pc.value='10';pc.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(d.querySelector('[data-k="P"][data-af="c"]').value==='9'&&d.querySelector('[data-at="P"] .tot').textContent==='10','book counts toward the cap of 10');
  pc.value='3';pc.dispatchEvent(new w.Event('change',{bubbles:true}));
  // traits: limit 2
  const tr=n=>d.querySelector(`[data-tr="${n}"]`);
  check(w,tr('Extrovert'));check(w,tr('Introvert'));check(w,tr('Carnivore'));
  ok(!tr('Carnivore').checked&&txt(w,'trCount')==='2/2','trait limit of 2');
  ok(skill(w,'Stealth')===13,'Introvert +10 Stealth (2xAGI 1 + LCK 1 + 10)');
  // background
  const bg=d.querySelector('[data-bg="Lowlife Legerdemain"]');check(w,bg);
  ok(skill(w,'Pickpocket')===13,'Lowlife Legerdemain +10 Pickpocket');
  ok(!!d.querySelector('.chip.free[data-pid="Pickpocket::Yoink!"]'),'Yoink! granted free by background');
  ok(d.getElementById('bgInfo').textContent.includes('Finder'),'background detail card shows quote');
  // skill packages share the background pick
  ok(d.querySelectorAll('#bgPk .chip').length===5,'5 skill packages in YAE rules');
  const sci=skill(w,'Science'),pk=d.querySelector('[data-bg="Walking Library"]');check(w,pk);
  ok(skill(w,'Science')===sci+10&&skill(w,'Pickpocket')===3,'Walking Library replaces the background: Science +10, Pickpocket back to 3');
  ok(!d.querySelector('[data-bg="Lowlife Legerdemain"]').checked&&txt(w,'bgCount')==='1/1'&&!d.querySelector('.chip.free[data-pid="Pickpocket::Yoink!"]'),'one pick, background perks gone');
  ok(!d.getElementById('bgInfo').textContent.includes('Bonus perks'),'skill package card has no bonus perks line');
  check(w,d.querySelector('[data-bg="Lowlife Legerdemain"]'));
  // perk bubble
  const chipEl=d.querySelector('[data-pid="Artillery::Fluid Proficiency"]');
  const ev=new w.Event('pointerover',{bubbles:true});ev.pointerType='mouse';chipEl.dispatchEvent(ev);
  ok(!d.getElementById('tip').hidden&&d.getElementById('tip').textContent.includes('Artillery 10'),'Fluid Proficiency bubble shows YAE requirement Artillery 10');
  ok(d.querySelector('[data-pid="Artillery::Fluid Proficiency"] .dots').children.length===3,'Fluid Proficiency has 3 ranks in YAE');
  // leaving the name gives time to move into the bubble and scroll it
  const tipEl=d.getElementById('tip');
  const ptr=(type,el,to)=>{const e=new w.MouseEvent(type,{bubbles:true,relatedTarget:to||null});e.pointerType='mouse';el.dispatchEvent(e)};
  ptr('pointerout',chipEl,d.body);ok(!tipEl.hidden,'bubble stays open right after the pointer leaves the name');
  await wait(320);ok(tipEl.hidden,'bubble closes shortly after the pointer leaves the name');
  ptr('pointerover',chipEl);ptr('pointerout',chipEl,tipEl);ptr('pointerover',tipEl);
  await wait(320);ok(!tipEl.hidden,'bubble stays open while the pointer is inside it');
  ptr('pointerout',tipEl,d.body);await wait(320);ok(tipEl.hidden,'bubble closes after the pointer leaves it');
  // switch to LoreOut rules
  const spY=+txt(w,'spLeft');ok(d.getElementById('rulesNote').textContent.includes('21 S.P.E.C.I.A.L. points'),'YAE rules: 21 creation points');
  click(w,d.querySelector('[data-rules="l"]'));
  ok(+txt(w,'spLeft')===spY+7&&d.getElementById('rulesNote').textContent.includes('28 S.P.E.C.I.A.L. points'),'LoreOut rules: 28 creation points (uSPECIALPoints 35)');
  ok(d.querySelectorAll('#bgs .chip').length===41,'41 backgrounds in LoreOut rules');
  ok(d.querySelectorAll('#bgPk .chip').length===5,'5 skill packages in LoreOut rules');
  ok(skill(w,'Artillery')===26,'tag adds 15 under LoreOut');
  ok(d.querySelector('[data-pid="Artillery::Fluid Proficiency"] .dots').children.length===2,'Fluid Proficiency has 2 ranks in LoreOut');
  // build code in the URL
  d.getElementById('name').value='Sniper ёж';d.getElementById('name').dispatchEvent(new w.Event('input',{bubbles:true}));
  await wait(400);
  const h=w.location.hash.slice(1);
  ok(/^b-[0-9A-Za-z]+$/.test(h),'URL hash holds the build as b-<base62> (letters, digits, hyphen only)');
  console.log('     code length',h.length,'chars:',h);
  click(w,d.getElementById('copy'));await wait(50);
  ok(d.getElementById('code').value===h,'Copy build code gives the same code as the URL');
  const before={sum:txt(w,'sum'),pts:txt(w,'ptsLeft'),pp:txt(w,'ppLeft'),sb:txt(w,'sbar')};
  let w2=await page(null,'#'+h);
  ok(txt(w2,'sum')===before.sum&&txt(w2,'ptsLeft')===before.pts&&txt(w2,'ppLeft')===before.pp&&txt(w2,'sbar')===before.sb,'opening the link restores the same build (summary, points, SPECIAL)');
  ok(w2.document.querySelector('[data-rules="l"]').getAttribute('aria-pressed')==='true','link keeps the LoreOut rules');
  ok(w2.document.querySelector('[data-tl="0"]').value==='2'&&w2.document.querySelector('[data-bg="Lowlife Legerdemain"]').checked,'link keeps training levels and background');
  // a link opened later replaces the build; a broken code is ignored
  w2.location.hash='#b-zzzz';await wait(50);
  ok(txt(w2,'sum')===before.sum,'a broken code in the link is ignored');
  d.getElementById('code').value='https://claude.ai/artifact/x#'+h;click(w,d.getElementById('load'));
  ok(txt(w,'msg')==='Build loaded.','Load accepts a full link');
  // Pip-Boy color
  const pipVar=win=>(win.document.documentElement.getAttribute('style')||'').match(/--pip:\s*([^;]+)/)?.[1].trim();
  ok(pipVar(w)==='#3cff5a'&&!w.location.hash.includes('-c'),'default color is the green, and the link has no color part');
  const pop=d.getElementById('pipPop');ok(pop.hidden,'color bubble starts closed');
  click(w,d.getElementById('pipBtn'));ok(!pop.hidden&&d.getElementById('pipBtn').getAttribute('aria-expanded')==='true','Pip-Boy Color button opens the bubble');
  const r=d.getElementById('pipR');r.value='255';r.dispatchEvent(new w.Event('input',{bubbles:true}));
  ok(pipVar(w)==='#ffff5a'&&txt(w,'pipRo')==='255','Red slider changes the page color');
  await wait(400);
  ok(/^#b-[0-9A-Za-z]+-cffff5a$/.test(w.location.hash),'link carries the color as a separate -c<rrggbb> part');
  ok(w.localStorage.getItem('yae-pip')==='ffff5a','color is remembered in this browser');
  const w3=await page(null,w.location.hash);
  ok(pipVar(w3)==='#ffff5a'&&w3.document.getElementById('pipR').value==='255'&&txt(w3,'sum')===txt(w,'sum'),'opening the link restores both the build and the color');
  const g=d.getElementById('pipG'),b=d.getElementById('pipB');
  for(const s of[r,g,b]){s.value='0';s.dispatchEvent(new w.Event('input',{bubbles:true}))}
  ok(pipVar(w)==='#6e6e6e','black is brightened to a readable grey');
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));ok(pop.hidden,'Escape closes the bubble');
  click(w,d.getElementById('pipReset'));await wait(400);
  ok(pipVar(w)==='#3cff5a'&&!w.location.hash.includes('-c'),'Default green resets the color and drops it from the link');
  // reset can be undone with Resume
  const code=w.location.hash.match(/^#b-[0-9A-Za-z]+/)[0];
  click(w,d.getElementById('reset'));click(w,d.getElementById('reset'));
  ok(!d.getElementById('resume').hidden,'after Reset build the Resume button appears');
  click(w,d.getElementById('resume'));await wait(400);
  ok(d.getElementById('resume').hidden&&w.location.hash.startsWith(code),'Resume brings the reset build back');
  // old build migration
  w=await page({name:'old',level:3,cfg:{},spec:{},alloc:{Handguns:5},tags:['Handguns'],perks:{'Survival::Soul Drinker':2,'General::Pre-War Presence':1,'Medicine::Law Enforcer':1},traits:['Carnivore','Four-Eyes'],extraTraits:['Four-Eyes']});
  const rb=w.document.getElementById('resume');
  ok(!rb.hidden&&rb.textContent.includes('old, level 3')&&w.document.getElementById('name').value==='','bare link opens a blank build and offers the saved one');
  click(w,rb);
  ok(rb.hidden&&w.document.getElementById('name').value==='old','Resume last build restores it');
  ok(w.document.querySelector('[data-pid="Survival::(-Vampire-) Blood Drinker"].on'),'old Soul Drinker id migrates');
  ok(w.document.querySelector('[data-tr="Four-Eyes"]').checked,'typed trait Four-Eyes migrates');
  ok(w.document.querySelector('[data-pid="Influence::Law Enforcer"] input')?.checked||w.document.querySelector('[data-pid="Influence::Law Enforcer"].on'),'Law Enforcer moves to Influence');
  console.log(fails?`${fails} failed`:'all passed');process.exit(fails?1:0);
})();
