const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'olivier-'));
const exe=path.join(dir,'Olivier.exe');fs.copyFileSync(path.resolve('Olivier.exe'),exe);
const named=process.argv.includes('--named'),audio=process.argv.includes('--audio')||named;
if(audio){
 fs.mkdirSync(path.join(dir,'Music'));
 if(named){
  for(const row of fs.readFileSync('tracks.txt','utf8').trim().split(/\r?\n/).slice(20)){
   const a=row.split('|');
   fs.writeFileSync(path.join(dir,'Music',a[2]+' - '+a[3]+'.mp3'),'test-only')
  }
 }else for(let i=1;i<=20;i++)fs.writeFileSync(path.join(dir,'Music',String(i).padStart(2,'0')+'.mp3'),'test-only');
}
let game,base,host,ids=[],s,rounds=0;
const ctx=vm.createContext({location:{hash:''},sessionStorage:{getItem(){}},localStorage:{getItem(){}},document:{querySelector(){return {}},querySelectorAll(){return []}},console});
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
async function main(){
 await boot();
 assert.equal((await fetch(base+'/party.txt')).status,404);
 s=await call(host);assert.equal(s.tracks,audio?20:0);assert.equal(s.tv,true);assert.equal(s.phase,'lobby');
 s=await call(host,'demo');assert.equal(s.board.length,40);
 s=await call(host,'pick',0);assert.equal(s.phase,'play');
 s=await call(host,'answer','4');assert.equal(s.phase,'result');assert.equal(s.delta[0],100);
 s=await call(host,'reset');
 s=await call(host,'demo','',{speed:'off'});
 s=await call(host,'pick',35);assert.equal(s.phase,'play');assert.equal(s.opts.length,4);
 s=await call(host,'reset');
 s=await call(host,'demo');
 for(let i of [5,15]){
  s=await call(host,'pick',i);
  assert.ok(s.picture);assert.ok((await fetch(base+'/picture')).ok);
  s=await call(host,'next');if(s.phase==='judge')s=await call(host,'next');
  s=await call(host,'next');
 }
 s=await call(host,'reset');
 for(let i=0;i<6;i++)ids.push((await call('','join','P'+i,{team:String(i>>1)})).token);
 await call('','join','Guest',{team:'0'},true);
 s=await call(host,'start');assert.equal(s.board.length,40);
 await call(ids[2],'pick',0,{},true);
 s=await call(host,'pause');assert.ok(s.paused);
 const old=ids[1];ids[1]=(await call('','recover','1',{pin:s.users[1].pin})).token;
 assert.equal((await call(old)).id,-1);
 s=await call(host,'pause');
 for(let i=0;i<40;i++)assert.equal(s.board[i].value,100*(i%5+1));
 let languages=[0,0];let actors=new Set(),modes=new Set(),tracks=[0,0];
 for(let it=0;it<350&&s.phase!=='end';it++){
  if(s.phase==='board'){
   s=await call(ids[2*s.turn],'pick',s.used.length);
   assert.equal(s.solution,'');assert.equal(s.revealed,null);
   continue;
  }
  modes.add(s.kind);
  if(s.phase==='result'){
   rounds++;if(s.set){tracks[s.set-1]++;if(s.opts.some(a=>/[а-яё]/i.test(a)))languages[s.set-1]++;}assert.ok(s.score.every(n=>n>=0));assert.ok(s.solution.length>0);
   s=await call(ids[0],'ready');s=await call(ids[2],'ready');continue;
  }
  if(s.phase==='warm'){
   assert.equal(s.q,'');await call(ids[0],'buzz','',{},true);
   s=await call(host,'next');assert.equal(s.phase,'buzz');
   s=await call(ids[0],'buzz');assert.equal(s.buzzed,true);
   await call(ids[1],'buzz','',{},true);
   if(s.used.length===36){
    s=await call(ids[2],'buzz');assert.equal(s.tied,true)
   }
   await new Promise(ok=>setTimeout(ok,s.used.length===37?2020:300));
   s=await call(host);assert.equal(s.phase,'solo');assert.equal(s.opts,null);
   let w=s.leader;assert.ok(s.used.length===36?w<=1:w===0);
   let other=ids[2*((w+1)%3)];await call(other,'buzz','',{},true);
   let active=await call(ids[2*w]);assert.equal(active.opts.length,4);
   await call(other,'answer',active.opts[0],{},true);
   s=await call(host,'next');assert.equal(s.phase,'buzz');
   await call(ids[2*w],'buzz','',{},true);
   s=await call(other,'buzz');await new Promise(ok=>setTimeout(ok,300));
   s=await call(other);assert.equal(s.phase,'solo');
   s=await call(other,'answer',s.opts[0]);if(s.phase==='buzz')s=await call(host,'next');
   assert.equal(s.phase,'result');continue;
  }
  if(s.phase==='intro'){s=await call(host,'next');continue}
  if(s.kind==='act'&&s.phase==='play'){
   const views=await Promise.all(ids.map(t=>call(t)));
   assert.equal(views.filter(a=>a.q).length,1);const id=views.findIndex(a=>a.secret);actors.add(id);
   s=await call(ids[id],'done');continue
  }
  const phase=s.phase,k=s.kind;
  if((k==='movie'||k==='join')&&phase==='play'){
   assert.ok(s.picture);let img=Buffer.from(await (await fetch(base+'/picture')).arrayBuffer());
   assert.equal(img.readUInt16BE(0),0xffd8);assert.ok(img.length>4000);
  }
  if(k==='music'){
   assert.equal(s.audio,audio);
   if(audio){
    let r=await fetch(base+'/audio');assert.equal(await r.text(),'test-only');
    let seek=await fetch(base+'/audio',{headers:{Range:'bytes=5-8'}});assert.equal(seek.status,206);assert.equal(await seek.text(),'only');
    assert.equal((await call(ids[0])).hint,'');
   }
  }
  let a=phase==='judge'?(k==='act'?'1':'111'):phase==='stake'?'20':k==='number'?'143':k==='join'?'проба':s.opts[0];
  const which=phase==='play'&&k==='poll'?[0,1,2,3,4,5]:[0,2,4];
  for(let i of which){
   let player=await call(ids[i]);assert.equal(player.sent,false);assert.equal(player.tv,false);
   s=await call(ids[i],'answer',a,{bet:k==='fortune'?'10':'0'});
   if(i===0&&rounds===0){
    await call(ids[1],'answer',a,{},true);
    await stop();await boot();s=await call(host);assert.ok(s.paused);assert.equal(s.phase,'play');assert.ok((await call(ids[0])).sent);
    s=await call(host,'pause');
   }
  }
  s=await call(host);
  if(phase==='play'&&k==='poll'){assert.equal(s.counts,null);assert.equal(s.phase,'predict')}
  if(k==='poll'&&phase==='predict')assert.equal(Math.max(...s.counts),6);
 }
 assert.equal(s.phase,'end');assert.equal(actors.size,6);assert.equal(rounds,81);assert.deepEqual(tracks,[10,10]);if(named)assert.deepEqual(languages,[6,6]);
 console.log('PASS',named?'auto':audio?'MP3':'text',rounds,'rounds,',modes.size,'modes,',actors.size,'actors; reconnect, restore, demo, validation, client templates');
}
main().catch(e=>{console.error(e.message,e.stack.split('\n').slice(-3));process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});
