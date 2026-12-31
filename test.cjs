const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'olivier-'));
const exe=path.join(dir,'Olivier.exe');fs.copyFileSync(path.resolve('Olivier.exe'),exe);
const extra=process.argv.includes('--extras')||process.argv.includes('--audio');
let game,base,host,ids=[],s,rounds=0;
const ctx=vm.createContext({location:{hash:''},sessionStorage:{getItem(){}},localStorage:{getItem(){}},document:{querySelector(){return {}},querySelectorAll(){return []}},console});
vm.runInContext(fs.readFileSync('host.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('app.js','utf8').split('async function poll()')[0],ctx);
function checkUI(s){ctx.test=s;let html=vm.runInContext('S=test;S.phase==="lobby"?lobby():scores()+stage()',ctx);assert.ok(!html.includes('undefined'))}
async function boot(){
 game=spawn(exe,['--test'],{windowsHide:true});
 const z=await new Promise((ok,no)=>{game.once('error',no);game.stdout.once('data',d=>ok(d.toString().trim().split(/\s/)[0]))});
 let url=new URL(z);base=url.origin;host=url.hash.slice(1)
}
async function stop(){if(game&&game.exitCode===null&&!game.killed)await new Promise(ok=>{game.once('exit',ok);game.kill()})}
async function call(token,op='state',v='',extra={},expectError=false){
 const r=await fetch(base+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,op,v:String(v),bet:'0',round:s?.round||'',...extra})});
 const a=await r.json();if(expectError){assert.ok(a.error);return}if(a.error)throw Error(op+' '+a.error);
 if(a.phase)checkUI(a);return a;
}
const data=f=>fs.readFileSync(f+'.txt','utf8').trim().split(/\r?\n/).map(x=>x.split('|'));
const rows=data('party'),demo=data('demo');
for(const bank of [rows,demo]){
 const topics=vm.runInContext('topics',ctx)
 const pictures=fs.readFileSync('visuals.dat','utf8').trim().split(/\r?\n/)
 for(const [i,[meta,q,answer,...others]] of bank.entries()){
  const [name,cost,pic]=meta.split(':');
  if(i<195){assert.ok(topics[name]);assert.equal(+cost,(i%5+1)*100)}
  if(name==='veto'){assert.ok(topics[q.split('^')[0]]);assert.ok(q.split('^')[1])}
  if(pic)assert.equal(Buffer.from(pictures[+pic-1],'base64').readUInt16BE(0),0xffd8)
  assert.ok(answer&&q);assert.equal(new Set([answer,...others]).size,others.length+1)
 }
}
const images=bank=>bank.map(row=>Number(row[0].split(':')[2])).filter(Boolean)
assert.equal(images(rows.slice(0,195)).length,80)
assert.equal(images(rows.filter(row=>row[0].startsWith('veto'))).length,5)
assert.equal(images(demo).length,13)
assert.equal(new Set([...images(rows),...images(demo)]).size,98)
const cues=['bonus','loss','family','steal','cat','wheel','spin','veto','stake','end','result','play','buzz']
for(const rate of [44100,48000]){
 const sounds=new Set()
 for(const id of cues){
  const samples=vm.runInContext('effectSamples("'+id+'",'+rate+')',ctx)
  assert.ok(samples.length>0&&samples.length<=3*rate)
  assert.ok(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<.98))
  assert.ok(samples.some(x=>Math.abs(x)>.05))
  sounds.add(Buffer.from(samples.buffer).toString('base64'))
 }
 assert.equal(sounds.size,cues.length)
}
const testAudio=vm.runInContext(`(()=>{
 let starts=0,stops=0;
 audioCtx={sampleRate:44100,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),
 createBufferSource:()=>({connect(){},disconnect(){},start(){starts++},stop(){stops++}})};
 const state={tv:true,phase:'modifier',mod:'cat'};
 cue({...state,tv:false});cue({...state,paused:true});sound=false;cue(state);
 sound=true;cue(state);cue({...state,paused:true});audioCtx=null;sfxCache.clear();
 return [starts,stops]
})()`,ctx)
assert.equal(testAudio.join(','),'1,1')
assert.ok(!demo.some(x=>rows.some(y=>x[1]===y[1])))
const get=(t=host)=>call(t);
const next=()=>call(host,'next')
async function checkImage(){

   const devices=await Promise.all([host,...ids].map(t=>get(t)))
   for(const view of devices){
    ctx.test=view;assert.ok(view.picture&&vm.runInContext('S=test;stage().includes("/picture?r=")',ctx))
   }
   const img=Buffer.from(await (await fetch(base+'/picture')).arrayBuffer())
   assert.equal(img.readUInt16BE(0),0xffd8)
}
async function testPresenter(){
 const transcript=vm.runInContext('lines',ctx)
 assert.ok(transcript.length>=150)
 assert.equal(new Set(transcript).size,transcript.length)
 assert.deepEqual(Array.from(vm.runInContext('Object.values(takes).flat()',ctx)).sort((a,b)=>a-b),Array.from(transcript,(_,i)=>i))
 for(const variant of ['voice','stage-voice']){
 const bank=fs.readFileSync(variant+'.dat')
 assert.equal(bank.readUInt32LE(0),transcript.length)
 for(let i=0;i<transcript.length;i++){
  const start=bank.readUInt32LE(4+i*4),end=bank.readUInt32LE(8+i*4)
  assert.ok(end<=bank.length&&end-start>12000)
  const clip=bank.subarray(start,end)
  assert.ok(clip.some(x=>x>200)&&clip.some(x=>x<55))
  if([0,24,transcript.length-1].includes(i)){
   const r=await fetch(base+'/'+variant+'/'+i)
   assert.equal(r.status,200)
   assert.ok(Buffer.from(await r.arrayBuffer()).equals(clip))
  }
 }
 assert.equal((await fetch(base+'/'+variant+'/'+transcript.length)).status,404)
 assert.equal((await fetch(base+'/'+variant+'.dat')).status,404)
 }
 const bank=fs.readFileSync('stage-voice.dat')
 assert.ok((await (await fetch(base+'/host.js')).text()).includes('function drawComic'))
 const report=vm.runInContext(`(()=>{
  const a=scriptFor(false),d=scriptFor(true);
  speed=false;extras=true;actingOn=true;const b=scriptFor(false);
  speed=true;extras=false;actingOn=false;
  const bits=[a.includes(takes.fast[0]),!a.includes(takes.extra[0]),b.includes(takes.slow[0]),b.includes(takes.extra[0]),b.includes(takes.mime[0]),d.includes(takes.demo[0])];
  for(let k=1;k<=3;k++){
   let l=chooseLine('cat',k),r=chooseLine('cat',k);
   bits.push(l!==r&&takes.cat.slice(2*k-2,2*k).includes(l)&&chooseLine('cat',k)===undefined)
  }
  resetComic();
  const state={kind:'quiz',score:[600,600,600],delta:[100,100,100],stage:1,num:1};
  bits.push(resultJoke(state)==='all1',resultJoke({...state,mod:'loss'})==='');
  bits.push(resultJoke({...state,score:[600,700,500],delta:[0,200,0]})==='lead')
  resetComic();
  return bits.every(Boolean)
 })()`,ctx)
 assert.ok(report)
 const ui=vm.createContext({location:{hash:''},sessionStorage:{getItem(){}},localStorage:{getItem(){},setItem(){}},
  document:{querySelector:q=>q==='#root'?{}:null,querySelectorAll:()=>[]},
  window:{scrollTo(){}},requestAnimationFrame:()=>1,AbortController,setTimeout:()=>1,clearTimeout(){}})
 vm.runInContext(fs.readFileSync('host.js','utf8')+'\n'+fs.readFileSync('app.js','utf8').split('async function poll()')[0],ui)
 const smoke=vm.runInContext(`(()=>{
  const press=(op,v='')=>root.onclick({target:{closest:()=>({dataset:{op,v}})}});
  let started='';request=op=>{started=op};
  S={phase:'lobby',tv:true,users:[],teams:['A','B','C'],urls:['/'],round:'lobby'};
  react(S);render();
  press('sample');
  press('voiceSwap');if(!classic||opening.i!==0)return false;
  press('voiceSwap');if(classic||opening.i!==0)return false;
  for(let i=0;i<3;i++){
   if(!opening?.sample||opening.i!==i||!root.innerHTML.includes(subtitle(takes.board[i])))return false;
   press('speech','next')
  }
  if(opening||started)return false;
  press('welcome');
  if(!root.innerHTML.includes(lines[0]))return false;
  press('speech','next');press('speech','hold');
  if(speech||opening.i!==1)return false;
  press('speech','first');press('speech','skip');
  if(opening||started)return false;
  press('start');if(started)return false;
  press('speech','skip');if(started!=='start')return false;
  Object.assign(S,{stage:3,phase:'modifier',round:'mod',mod:'cat',target:-1,opener:0,team:-1,score:[600,500,700]});
  react(S);render();const saved=speech;react(S);
  if(!saved||saved!==speech||!root.innerHTML.includes('broadcast'))return false;
  S.phase='play';S.round='play';react(S);render();
  if(speech||caption)return false;
  S.tv=false;S.id=1;S.team=0;render();
  return !root.innerHTML.includes('id="comic"')
 })()`,ui)
 assert.ok(smoke)
 // A delayed audio fetch must not play after skipping the line.
 ui.payload = bank.subarray(bank.readUInt32LE(4),bank.readUInt32LE(8))
 assert.ok(await vm.runInContext(`(async()=>{
  let release,starts=0,stops=0;
  audioCtx={state:'running',currentTime:1,
   createBuffer:(n,len,rate)=>{const a=new Float32Array(len);return {duration:len/rate,getChannelData:()=>a}},
   createBufferSource:()=>({connect(){},disconnect(){},start(){starts++},stop(){stops++}})};
  const reply={ok:true,arrayBuffer:async()=>payload};
  fetch=()=>new Promise(resolve=>{release=resolve});
  const first=say(0,1);stopVoice();release(reply);await first;
  if(starts!==0)return false;
  fetch=async url=>{if(url!=='/stage-voice/0')throw Error('wrong bank');return reply};
  for(let i=1;i<=3;i++){
   await say(0,i);
   if(!speech?.samples?.length||speech.samples.length!==payload.length||!speech.samples.every(Number.isFinite))return false;
   stopVoice();
  }
  return starts===3&&stops===3
 })()`,ui))
}
async function main(){
 await boot()
 await testPresenter()
 for(let p of ['party.txt','audio','picture'])assert.equal((await fetch(base+'/'+p)).status,404)
 s=await get();assert.equal(s.phase,'lobby');assert.ok(s.tv)
 s=await call(host,'demo');assert.equal(s.board.length,65)
 for(let v of ['wheel','family','steal','cat','bonus','loss']){
  s=await call(host,'preview',v);assert.equal(s.mod,v);assert.ok(!s.q&&!s.opts)
  if(v==='wheel')s=await call(host,'roll','skip')
  else if(['steal','cat'].includes(v))s=await call(host,'target','2')
  else s=await next()
  if(s.phase==='play')s=await call(host,'answer',s.opts[0])
  assert.equal(s.phase,'result');s=await next()
 }
 s=await call(host,'pick',0);assert.ok(s.picture);s=await call(host,'answer','ошибка')
 assert.equal(s.phase,'judge');s=await call(host,'answer','011');assert.equal(s.delta[0],0)
 s=await next();s=await call(host,'preview','stage');assert.equal(s.stage,2)
 s=await call(host,'preview','final')
 while(s.phase==='veto'){assert.equal(s.turn,0);s=await call(host,'ban',0)}
 assert.equal(s.phase,'stake');s=await call(host,'answer','10');s=await call(host,'answer',s.opts[0]);s=await next();assert.equal(s.phase,'end')
 s=await call(host,'reset')
 for(let i=0;i<6;i++)ids.push((await call('','join','P'+i,{team:String(i>>1)})).token)
 await call('','join','Guest',{team:'0'},true)
 s=await call(host,'start','',{speed:extra?'on':'off',extras:extra?'on':'off',actingOn:extra?'on':'off'})
 assert.equal(s.total,extra?212:196)
 await call(ids[2],'pick',0,{},true)
 s=await call(host,'pause');assert.ok(s.paused)
 const old=ids[1];ids[1]=(await call('','recover','1',{pin:s.users[1].pin})).token
 assert.equal((await call(old)).id,-1);s=await call(host,'pause')
 let mods={},teams=[0,0,0],veto=0,stages=new Set(),actors=new Set(),picture=0,topics=new Set(),correct,prev,nextExpected,rolls=0,first=true,warm=0;
 const professions=['it','med','vet'],seen=new Set(),points=professions.map(()=>[0,0,0])
 for(let it=0;it<1400&&s.phase!=='end';it++){
  if(s.phase==='board'){
   assert.equal(s.board.length,65)
   assert.ok(s.board.every((c,i)=>!c.q&&!c.mod&&!c.answer&&c.value===s.stage*100*(i%5+1)))
   stages.add(s.stage);s.board.forEach(c=>topics.add(c.title))
   let i=s.used.length;teams[s.turn]++;prev=s.score;correct=rows[i][2].split('~')[0];
   if(i===65)await call(ids[2*s.turn],'pick','0',{},true)
   s=await call(ids[2*s.turn],'pick',i)
   assert.equal(s.solution,'');assert.equal(s.revealed,null)
   if(i%65>=60){
    const field=professions.indexOf(s.title)
    assert.ok(field>=0&&!s.mod&&s.phase==='play')
    const source=rows.find(([key])=>key.startsWith(s.title+':'+(i%5+1)*100+':'))
    assert.ok(source&&source[1]===s.q&&!seen.has(s.q)&&s.picture)
    seen.add(s.q)
    correct=source[2]
    points[field][s.stage-1]+=s.price
   }
   if(s.mod)mods[s.mod]=(mods[s.mod]||0)+1
   continue
  }
  if(s.phase==='modifier'||s.phase==='wager'){
   assert.ok(!s.opts&&!s.q&&!s.picture)
   assert.equal((await fetch(base+'/picture')).status,404)
   let o=s.opener,t=(o+1)%3
   if(s.phase==='wager'){
    assert.equal(s.cap,Math.min(s.score[o],500*s.stage))
    await call(ids[2*t],'roll','Красное',{bet:'1'},true)
    await call(ids[2*o],'roll','Зеро',{bet:String(s.cap+1)},true)
    if(!s.cap||++rolls===2){s=await call(ids[2*o],'roll','skip');assert.deepEqual(s.score,prev);continue}
    const cap=s.cap;s=await call(ids[2*o],'roll','Зеро',{bet:String(cap)})
    assert.equal(s.phase,'spin');assert.equal(s.score[o],prev[o]+(s.spin===0?10:-1)*cap)
    assert.ok(!s.q&&!s.opts);prev=s.score;s=await next()
   }else if(['cat','steal'].includes(s.mod)){
    await call(ids[2*t],'target',o,{},true);await call(ids[2*o],'target',o,{},true)
    s=await call(ids[2*o],'target',t);assert.equal(s.target,t)
   }else s=await next()
   assert.equal(s.phase,'play');continue
  }
  if(s.phase==='veto'){
   if(!veto){assert.equal(s.score[s.turn],Math.min(...s.score));assert.equal(s.veto.length,17)}
   assert.ok(s.veto.every(x=>!topics.has(x)));assert.ok(!s.q&&!s.opts&&!s.solution)
   let round=s.round,t=s.turn
   await call(ids[2*((t+1)%3)],'ban',0,{},true)
   if(veto===3){await stop();await boot();s=await get();assert.ok(s.paused);s=await call(host,'pause');assert.equal(s.round,round)}
   s=await call(ids[2*t],'ban',s.veto[0]===(extra?'flag':'geo')?1:0);veto++
   await call(ids[2*t+1],'ban',0,{round},true)
   if(s.phase==='veto')assert.equal(s.turn,(t+1)%3)
   continue
  }
  if(s.phase==='stake'){
   assert.ok(s.title&&!s.q&&!s.opts);assert.equal((await fetch(base+'/picture')).status,404)
   for(let i of [0,2,4])s=await call(ids[i],'answer',Math.min(50,s.score[i/2]))
   assert.equal(s.phase,'play');assert.ok(s.q);correct=rows.find(x=>x[0].startsWith('veto')&&x[1].startsWith(s.title+'^'))[2];continue
  }
  if(s.phase==='result'){
   rounds++;assert.equal(s.num,rounds);assert.ok(s.score.every(n=>n>=0));assert.ok(s.solution)
   if(professions.includes(s.title))assert.ok(s.delta.every(d=>d===s.price))
   if(s.mod){
    let delta=[s.price,s.price,s.price]
    if(s.mod==='cat')delta=delta.map((d,t)=>t===s.target?d:0)
    if(s.mod==='family')delta=[0,s.price*2,s.price*2]
    if(s.mod==='bonus')delta[s.opener]+=1000
    if(s.mod==='loss')delta[s.opener]-=Math.min(1000,prev[s.opener])
    if(s.mod==='steal'){let d=Math.min(prev[s.target],s.price);delta[s.opener]+=d;delta[s.target]-=d}
    assert.deepEqual(s.delta,delta);assert.deepEqual(s.score,prev.map((n,i)=>n+delta[i]))
   }
   if(s.kind==='final')assert.ok(s.delta.every(x=>x===50))
   if(extra){s=await call(ids[0],'ready');s=await call(ids[2],'ready')}else s=await next()
   continue
  }
  if(s.phase==='warm'){
   assert.equal(s.q,'');s=await next();assert.equal(s.phase,'buzz')
   if(s.picture){
    ctx.test=s;assert.ok(vm.runInContext('S=test;stage().includes("/picture?r=")',ctx))
    ctx.test=await get(ids[0]);assert.ok(vm.runInContext('S=test;stage().includes("ЗНАЕМ!")&&!stage().includes("/picture?r=")',ctx))
   }
   s=await call(ids[0],'buzz')
   if(++warm===1){await call(ids[1],'buzz','',{},true);s=await call(ids[2],'buzz');assert.ok(s.tied)}
   // Let the server close its 200 ms tie window before reading the result.
   await new Promise(ok=>setTimeout(ok,warm===2?2020:250))
   s=await get();assert.equal(s.phase,'solo');assert.equal(s.opts,null)
   if(warm===2)assert.equal(s.leader,0)
   if(s.picture){picture++;await checkImage()}
   const w=ids[2*s.leader];s=await call(w,'answer',correct);assert.equal(s.phase,'result');continue
  }
  if(s.phase==='intro'){s=await next();continue}
  if(s.kind==='act'&&s.phase==='play'){
   const views=await Promise.all(ids.map(t=>call(t)));assert.equal(views.filter(a=>a.q).length,1)
   const id=views.findIndex(a=>a.secret);actors.add(id);s=await call(ids[id],'done');continue
  }
  const p=s.phase,k=s.kind
  if(s.picture&&p==='play'){
   picture++;await checkImage()
  }
  if(s.mod==='cat')await call(ids[s.opener*2],'answer',correct,{},true)
  let a=p==='judge'?(k==='act'?'1':'000'):k==='number'?'143':k==='poll'?s.opts[0]:correct
  const which=s.mod==='cat'?[2*s.target]:s.mod==='family'||(p==='play'&&k==='poll')?[0,1,2,3,4,5]:[0,2,4]
  for(let i of which){
   s=await call(ids[i],'answer',s.mod==='family'&&i===0?s.opts.find(x=>x!==correct):a)
   if(first){first=false;await call(ids[1],'answer',a,{},true);await stop();await boot();s=await get();assert.ok(s.paused);assert.ok((await get(ids[0])).sent);s=await call(host,'pause')}
  }
  if(p==='play'&&k==='poll')assert.equal(s.phase,'predict')
 }
 assert.equal(s.phase,'end');assert.equal(stages.size,3);assert.equal(topics.size,39);assert.equal(veto,16)
 assert.deepEqual(teams,[65,65,65]);assert.equal(rounds,extra?212:196);assert.equal(actors.size,extra?6:0)
 assert.equal(seen.size,15);for(const perRound of points)assert.deepEqual(perRound,[500,1000,1500])
 console.log('PASS 15 distinct profession questions, 500/1000/1500 points per field')
 assert.equal(Object.keys(mods).length,6);assert.ok(Object.values(mods).every(n=>n===6));assert.equal(picture,81)
 console.log('PASS',rounds,'results, 6 phones, 81 images, 13 sounds, 36 modifiers, 16 vetoes, demo, recovery, stakes, privacy, rendering')
}
main().catch(e=>{console.error(e.message,e.stack.split('\n').slice(-3));process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});
