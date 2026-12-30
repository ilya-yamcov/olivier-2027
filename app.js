const $=s=>document.querySelector(s),root=$('#root');
const titles={poll:'Большинство',number:'Ближе всех',act:'Пантомима'};
const topics={"join":"Шлакоблокунь","bad":"Бюро плохих переводов","explain":"Объясняю как могу","emoji":"Угадай по эмодзи","salad":"Салатовая экспертиза","gift":"Подарок от бывшего","box":"Чёрный ящик","school":"Школьная программа","retro":"Верните мой 2007-й","club":"Компьютерный клуб","build":"Секс или стройка?","mind":"Испорченный разум","it":"У меня локально работает","literal":"Нейросеть ебанулась","dad":"Батя в интернете","anti":"Антонимы на минималках","double":"Два в одном","film":"Ирония судьбы","jan":"Первое января","truth":"Правда или пиздёж","early":"Кто раньше?","meme":"Мемология","movie":"Кино по деталям","bed":"Постельный режим","friend":"Мы просто друзья","med":"Есть кто-нибудь из врачей?","zoom":"Что за хрень?","invent":"Гений или выдумка?","price":"Без мам, пап и кредитов","gender":"Поменяли пол","santa":"Пьяный Дед Мороз","glass":"Что в бокале?","link":"Что общего?","math":"Математика навеселе","ad":"Рекламная пауза","vk":"Легенды ВКонтакте","word":"Неприличная этимология","bar":"Минздрав предупреждал","vet":"Лапы, провода и тревога","scan":"Есть пробитие","story":"Что было дальше?","law":"А так можно было?","cover":"Под шубой","tv":"Голубой огонёк","world":"А у них как?","tree":"Ёлки-палки","logic":"Логика вышла из чата","geo":"Где мы вообще?","genius":"Великие двоечники","clue":"Пять подсказок","flag":"Чей это флаг?","body":"Человеческий организм","time":"Убийца времени","mtv":"MTV и МУЗ-ТВ","illusion":"Показалось","black":"Чёрный юмор","d0":"Склей слова","d1":"Картинки","d2":"Сколько всего?","d3":"Счёт в уме","d4":"Гости","d5":"Подарочная","d6":"Чёрный ящик","d7":"Блиц","d8":"Назад в 2007","d9":"Перемена","d10":"18+","d11":"Разминка","d12":"Команда","d13":"Склей слова · 2","d14":"Картинки · 2","d15":"Сколько всего? · 2","d16":"Счёт в уме · 2","d17":"Гости · 2","d18":"Подарочная · 2","d19":"Чёрный ящик · 2","d20":"Блиц · 2","d21":"Назад в 2007 · 2","d22":"Перемена · 2","d23":"18+ · 2","d24":"Разминка · 2","d25":"Команда · 2","d26":"Склей слова · 3","d27":"Картинки · 3","d28":"Сколько всего? · 3","d29":"Счёт в уме · 3","d30":"Гости · 3","d31":"Подарочная · 3","d32":"Чёрный ящик · 3","d33":"Блиц · 3","d34":"Назад в 2007 · 3","d35":"Перемена · 3","d36":"18+ · 3","d37":"Разминка · 3","d38":"Команда · 3"};
const topic=k=>esc(topics[k]||k);
const groups=['Угарные','Новый год','Интеллект','Ностальгия','18+','Профессии'];
let extras=false,actingOn=false;
const mods={cat:'Кот в мешке',steal:'Ограбление',bonus:'Премия +1000',loss:'Штраф −1000',family:'Семейный подряд'};
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
let speed=true;
let tvKey=location.hash.slice(1)||sessionStorage.getItem('tv')||'';
if(location.hash){sessionStorage.setItem('tv',tvKey);history.replaceState(null,'','/')}
let token=tvKey||localStorage.getItem('player')||'',S,stamp='',finish=0,net=0,team=0,sound=true,audioCtx,lock=false,feedback,lastRound='',seq=0;
function btn(title,op,v='',cls='',disabled=false){return '<button type="button" class="'+cls+'" data-op="'+op+'" data-v="'+esc(v)+'" '+(disabled?'disabled':'')+'>'+title+'</button>'}
function toast(msg){clearTimeout(feedback);$('#toast').textContent=msg;feedback=setTimeout(()=>$('#toast').textContent='',4000)}
// Short mono effects. Each effect is synthesized once, without network requests.
const sfxCache=new Map();
let playing=null;
function effectSamples(id,rate){
 const data=new Float32Array(Math.ceil(rate*2.85));
 let seed=90371,last=0;
 function add(at,duration,volume,sample,attack=.003,decay=3){
  let base=Math.round(rate*at),n=Math.floor(rate*duration);
  for(let i=0;i<n;i++){
   let t=i/rate,u=i/n;
   data[base+i]+=volume*Math.min(1,t/attack)*Math.pow(1-u,decay)*sample(t,u);
  }
  last=Math.max(last,base+n)
 }
 const tau=Math.PI*2;
 function tone(at,dur,f,g,amp,attack,decay){
  add(at,dur,amp,(t,u)=>Math.sin(tau*t*(f+(g-f)*u*.5)),attack,decay)
 }
 function noise(at,dur,amp,smooth=.52){
  let low=0;
  add(at,dur,amp,()=>{seed=(seed*16807)%2147483647;low+=smooth*(seed/1073741824-1-low);return low},.001,2)
 }
 function coin(t,f){
  tone(t,.44,f,f*.996,.24);tone(t,.27,f*1.52,f*1.51,.13);tone(t,.12,f*2.63,f*2.6,.06);noise(t,.024,.1)
 }
 function tick(t,a){
  tone(t,.045,1130,410,a,.001);noise(t,.034,a*.83,.9)
 }
 function cash(){
  noise(0,.1,.4);tone(.02,.15,310,73,.3);
  [0,.084,.205,.28].forEach((dt,i)=>coin(.095+dt,[1370,1830,1420,2210][i]))
 }
 switch(id){
  case 'bonus':cash();break;
  case 'loss':
   for(let i of [0,.26]){tone(i,.41,169-i*120,79,.36,.009,1.3);tone(i,.32,338-i*240,158,.19);noise(i,.16,.13,.29)}break;
  case 'cat':
   // A rustling bag and a pitched meow.
   for(let i of [0,.05,.12])noise(i,.14,.23,.7);
   for(let h of [1,2,3]){
    add(.17,.72,.24/h,(t,u)=>Math.sin(tau*h*(402*t+574*t*t-711*t*t*t+1.9*Math.sin(32*t)*u)),.095,1.1)
   }break;
  case 'family':
   for(let v of [0,.39]){tone(v,.17,127,41,.52,.008);tone(v+.145,.15,103,49,.33,.007);noise(v,.085,.12,.19)}
   coin(.72,1240);break;
  case 'steal':
   for(let v of [0,.235,.47]){tone(v,.128,480,862,.19,.012,.7);tone(v+.115,.115,862,480,.18,.005,1.1)}
   noise(.67,.14,.22);tone(.67,.24,210,61,.38);break;
  case 'wheel':
   for(let i=0;i<9;i++)tick(i*.044+.004*i*i,.28);
   coin(.69,1540);break;
  case 'spin':
   for(let i=0;i<31;i++){const u=i/31;tick(2.28*(.34*u+.66*u*u*u),.22+.1*u)}
   tone(2.33,.27,490,93,.36);coin(2.38,1280);break;
  case 'veto':noise(0,.18,.33);noise(.073,.21,.23);tick(.14,.32);break;
  case 'buzz':tone(0,.19,770,770,.27);break;
  case 'result':tone(0,.24,740,1250,.19);break;
  case 'stake':noise(0,.28,.2,.3);coin(.14,1065);break;
  case 'end':cash();for(let i=0;i<37;i++)noise(.31+i*.023,.09,.16,.86);break;
  default:tick(0,.17)
 }
 return data.slice(0,last)
}
function silence(){
 if(playing){playing.stop();playing.disconnect();playing=null}
}
function enableAudio(){
 if(!S.tv||!window.AudioContext)return;
 try{
  if(!audioCtx)audioCtx=new window.AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
 }catch{sound=false}
}
function cue(s){
 silence();
 if(!s.tv||s.paused||!sound||!audioCtx||s.phase==='lobby')return;
 const id=['modifier','wager'].includes(s.phase)?s.mod:s.phase;
 try{
  if(!sfxCache.has(id)){
   const raw=effectSamples(id,audioCtx.sampleRate);
   const buffer=audioCtx.createBuffer(1,raw.length,audioCtx.sampleRate);
   buffer.getChannelData(0).set(raw);sfxCache.set(id,buffer)
  }
  const player=playing=audioCtx.createBufferSource();
  player.buffer=sfxCache.get(id);player.connect(audioCtx.destination);
  player.onended=()=>{if(playing===player)playing=null;player.disconnect()};
  player.start()
 }catch{sound=false;toast('Звук недоступен. Игра продолжится без него.')}
}
async function request(op='state',v='',extra={}){
 if(lock)return;let action=op!=='state';if(action)lock=true;
 const n=++seq;
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),4500);
 try{
  let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,v:String(v),token,round:S?.round||'',speed:speed?'on':'off',extras:extras?'on':'off',actingOn:actingOn?'on':'off',bet:'0',...extra}),signal:ctrl.signal});
  let s=await res.json();if(n!==seq)return;
  if(s.error){toast(s.error);return}
  if(s.token){token=s.token;localStorage.setItem('player',token);stamp='';return}
  if(tvKey&&!s.tv){sessionStorage.removeItem('tv');tvKey='';token=localStorage.getItem('player')||'';toast('Открой табло по ссылке из окна игры');return}
  if(!s.tv&&s.id<0&&token){localStorage.removeItem('player');token=''}
  S=s;finish=Date.now()+s.ms;
  const key=[s.rev,s.round,s.id,s.tv,s.paused,s.demo].join('/');
  if(stamp!==key){
   let changed=s.round!==lastRound;stamp=key;lastRound=s.round;
   if(s.tv&&(changed||s.paused))cue(s);
   render(changed);
   if(changed)window.scrollTo(0,0);
  }
 }catch(err){console.warn(err);toast('Нет связи с игрой. Переподключаемся…')}
 finally{clearTimeout(timeout);if(action){lock=false;setTimeout(()=>request(),60)}}
}
function artwork(){
 const c=$('#art'),x=c.getContext('2d');x.scale(2,2);
 function shape(col,points){x.fillStyle=col;x.beginPath();for(let [a,b] of points)x.lineTo(a,b);x.closePath();x.fill()}
 function disc(col,a,b,w,h=w){x.fillStyle=col;x.beginPath();x.ellipse(a,b,w,h,0,0,Math.PI*2);x.fill()}
 function star(a,b,r){shape('#ffdf78',Array.from({length:8},(_,i)=>[a+Math.cos(i*Math.PI/4)*r*(i%2?.28:1),b+Math.sin(i*Math.PI/4)*r*(i%2?.28:1)]))}
 const cream='#fff4d8',ink='#092d33',mint='#84e1af',gold='#ffd158';
 for(let i=0;i<18;i++)star((i*97+4)%420,(i*133+30)%340,5+i%5*3);
 disc('#aa3625',215,369,161,19);disc(ink,208,355,85,18);disc(mint,208,348,82,16);
 x.save();x.translate(293,174);x.rotate(.43);disc(ink,0,-59,13,105);disc(cream,-3,-60,7,98);x.restore();
 disc(ink,209,211,172,137);disc(mint,209,210,164,129);disc('#40b893',209,224,158,104);
 disc(ink,209,200,176,69);disc(cream,209,198,168,61);disc('#ffdd99',205,181,146,61);
 for(let i=0;i<110;i++){
  let a=i*2.4,r=Math.sqrt(i/111),u=205+Math.cos(a)*139*r,v=179+Math.sin(a)*58*r;
  x.save();x.translate(u,v);x.rotate(a);let color=['#f18a35','#6ca845',cream,'#f8bc75','#ee907c','#218562'][i%6];
  if(i%3==1)disc(color,0,0,10);else{x.fillStyle=color;x.fillRect(-10,-10,21,21)}x.restore()
 }
 shape(ink,[[147,137],[195,9],[264,133]]);shape(cream,[[157,132],[195,22],[254,132]]);
 shape('#ef5343',[[167,101],[177,71],[234,93],[251,125]]);disc(gold,195,20,19);disc(cream,191,14,9);
 disc(ink,203,220,82,9);for(let a of [142,264]){disc(ink,a,222,58,43);disc(cream,a-20,210,10,7);disc(cream,a-3,203,5)}
 disc(ink,205,284,32,19);disc('#f46854',208,293,19,9);disc('#ffae85',118,280,17,8);disc('#ffae85',294,280,17,8)
}
const teamName=t=>'<span class="t'+t+' teamcolor">'+esc(S.teams[t])+'</span>';
function joinPanel(){
 let url=S.urls[net]||S.urls[0];
 return '<div class="panel join"><h3>Сканируй и играй</h3><p>Все устройства в одной сети Wi-Fi</p><canvas id="qr" width="330" height="330"></canvas>'+
 (S.urls.length>1?'<select id="network" aria-label="Адрес игры">'+S.urls.map((u,i)=>'<option value="'+i+'" '+(i===net?'selected':'')+'>'+esc(u)+'</option>').join('')+'</select>':'<code>'+esc(url)+'</code>')+'</div>'
}
function teams(){
 return '<div class="teams">'+S.teams.map((n,t)=>{
 let users=S.users.map((u,i)=>({...u,i})).filter(u=>u.team===t);
 return '<div class="team t'+t+'"><div class="spread"><h3>'+esc(n)+'</h3><small>'+users.length+' / 2</small></div>'+[0,1].map(i=>users[i]?'<div class="slot"><i></i>'+esc(users[i].name)+(S.paused?'<b>'+users[i].pin+'</b>':btn('×','remove',users[i].i,'quiet'))+'</div>':'<div class="slot empty"><i></i>Ждём игрока</div>').join('')+'</div>'
 }).join('')+'</div>'
}
function lobby(){
 if(S.tv)return '<div class="hero"><div class="poster"><div class="kicker">Новогоднее шоу &nbsp; ✦ &nbsp; 2027</div><h1>ОЛИВЬЕ<span>на</span><em>МИЛЛИОН</em></h1><canvas id="art" width="840" height="800"></canvas><div class="cap">3 команды<br>6 игроков</div></div>'+joinPanel()+'</div>'+teams()+
 '<footer><div class="row">'+btn('Репетиция с ботами','demo','','quiet',!!S.users.length)+btn('Правила','rules','','quiet')+btn(speed?'Блиц · кнопка':'Блиц · все','speed','','quiet')+btn('Опросы и числа '+(extras?'✓':'＋'),'extras','',extras?'selected':'quiet')+btn('Пантомима '+(actingOn?'✓':'＋'),'actingOn','',actingOn?'selected':'quiet')+'</div><div class="row"><p>'+S.users.length+' из 6 в сборе</p>'+btn('Начать игру  →','start','','big',S.users.length!==6)+'</div></footer><p class="format">3 × 65 вопросов · 36 сюрпризов, включая Фортуну, в ячейках · финал. Дополнительные конкурсы включаются отдельно.</p>';
 if(S.id>=0)return '<div class="stage"><div class="kicker">Ты в игре!</div><h2>'+esc(S.users[S.id].name)+'</h2><h3>'+teamName(S.team)+'</h3><p>На связи '+S.users.length+' из 6. Оставь эту вкладку открытой.</p>'+btn('Правила','rules','','quiet')+'</div>';
 if(S.demo)return '<p>Сейчас идёт репетиция на ноутбуке.</p>';
 if(S.phase!=='lobby')return '<div class="stack"><h2>Вернуться в игру</h2><p>Поставьте игру на паузу с ноутбука. Рядом с твоим именем появится код.</p><select id="slot">'+S.users.map((u,i)=>'<option value="'+i+'">'+esc(u.name)+'</option>').join('')+'</select><input id="pin" inputmode="numeric" placeholder="Код из 4 цифр">'+btn('Вернуться','recover')+'</div>';
 let counts=S.teams.map((_,t)=>S.users.filter(u=>u.team==t).length);
 if(counts[team]===2)team=counts.findIndex(n=>n<2);
 return '<div class="stack"><h2>Выбери команду</h2>'+S.teams.map((name,t)=>btn(esc(name)+' · '+counts[t]+'/2','team',t,team==t?'selected':'quiet',counts[t]==2)).join('')+
 (team<0?'<p>Все места заняты. На табло можно убрать лишнего игрока.</p>':'<label>Твоё имя<input id="name" maxlength="18" placeholder="Как тебя зовут?"></label>'+(counts[team]===0?'<label>Название команды<input maxlength="22" id="label" placeholder="'+esc(S.teams[team])+'"></label>':'')+btn('Войти в игру','join'))+'</div>'
}
function scores(){return '<div class="scores '+(S.phase==='spin'?'delayed':'')+'">'+S.teams.map((n,t)=>'<div class="score t'+t+'"><span>'+esc(n)+'</span><strong>'+S.score[t]+'</strong></div>').join('')+'</div>'}
function board(){
 const mine=S.demo||S.turn===S.team;
 const rows=Array.from({length:13},(_,r)=>{
  let cells=S.board.slice(5*r,5*r+5),group=[0,0,0,0,1,1,2,2,3,3,4,4,5][r];
  let closed=cells.every((_,j)=>S.used.includes(S.offset+5*r+j));
  return '<div class="topic group'+group+(closed?' closed':'')+'"><b><small>'+groups[group]+'</small>'+topic(cells[0].title)+(cells[0].kind==='blitz'?' ⚡':'')+'</b>'+cells.map((c,j)=>{
   const id=S.offset+5*r+j;
   return S.used.includes(id)?'<span class="used">✓</span>':btn(c.value,'pick',id,'',!mine)
  }).join('')+'</div>'
 }).join('');
 return '<div class="spread turn"><h3>'+(S.demo?'Выбери вопрос':mine?'Ваш ход':'Выбирают '+teamName(S.turn))+'</h3><b>'+S.progress+' / 65</b></div><div class="board">'+rows+'</div>'+(S.demo?'<div class="preview">'+(S.stage<3?btn('Следующий раунд','preview','stage','quiet'):'')+btn('Финал','preview','final','quiet')+Object.entries({...mods,wheel:'Фортуна'}).map(([v,n])=>btn(n,'preview',v,'quiet')).join('')+'</div>':'')
}
function veto(){
 const mine=S.team===S.turn;
 return '<h3>'+(mine?'Уберите одну тему':'Вычёркивают '+teamName(S.turn))+' · осталось '+S.veto.length+'</h3>'+
 '<p>'+(S.removed?'Вычеркнули «'+topic(S.removed)+'». ':'')+'Последняя тема достанется всем. По таймеру игра вычеркнет случайную.</p>'+
 '<div class="veto">'+S.veto.map((title,i)=>mine?btn('× &nbsp;'+topic(title),'ban',i,'quiet'):'<div>'+topic(title)+'</div>').join('')+'</div>'
}
function wheel(){return '<div class="wheelbox"><div class="wheel '+(S.spin>=0?'spin':'')+'" style="--angle:'+(1440-(S.spin+.5)*360/37)+'deg"></div></div>'}
function betInput(max){return '<label>Ставка от 0 до '+max+'<input id="amount" type="number" inputmode="numeric" min="0" max="'+max+'" value="'+Math.min(100,max)+'"></label>'}
function progress(){
 if(S.mod==='family')return '<p>Ответили '+S.submitted.length+' из 6</p>';
 if(S.mod==='cat')return '<p>Отвечают только '+teamName(S.target)+'</p>';
 let poll=S.kind==='poll'&&S.phase==='play';
 return '<div class="line">'+(poll?'<span class="pill">Проголосовали '+S.submitted.length+' / 6</span>':S.teams.map((_,t)=>'<span class="pill">'+teamName(t)+(S.submitted.includes(t)?' ✓':' ···')+'</span>').join(''))+'</div>'
}
function answers(){return '<div class="res stack">'+S.teams.map((_,t)=>'<div class="spread">'+teamName(t)+'<b>'+esc(S.revealed[t]||'Пропуск')+'</b>'+(S.phase==='result'?'<strong class="'+(S.delta[t]<0?'danger':'ok')+'">'+(S.delta[t]>0?'+':'')+S.delta[t]+'</strong>':'')+'</div>').join('')+'</div>'}
function surprise(){
 if(S.mod==='wheel')return S.transfer?'<p>Фортуна · '+teamName(S.opener)+' '+(S.transfer>0?'+':'')+S.transfer+' уже в счёте</p>':'';
 const s=S,who=teamName(s.opener),target=s.target<0?'':teamName(s.target);
 let note={
  family:'Каждый отвечает со своего телефона. Оба в паре ответили верно? Получаете '+(s.price*2)+' очков. Иначе 0.',
  cat:target?'Отвечают только '+target:who+' передают вопрос соперникам. Только выбранная пара сможет ответить.',
  steal:target?who+' могут забрать ещё до '+s.price+' у команды '+target:who+' выбирают соперника. За верный ответ заберут у него до '+s.price+' очков сверх цены вопроса. Отвечают все.',
  bonus:who+' получат 1000 очков сверх результата вопроса.',
  loss:who+' теряют до 1000 из текущего счёта. Очки за верный ответ сохраняются.'
 }[s.mod];
 if(s.phase==='modifier'){
  const choose=['cat','steal'].includes(s.mod);
  return '<div class="kicker">Сюрприз в ячейке</div><h2 class="gold">'+mods[s.mod]+'</h2><h3>'+note+'</h3>'+
  (choose?(s.team===s.opener?'<div class="duo">'+s.teams.map((n,t)=>t===s.opener?'':btn(esc(n),'target',t)).join('')+'</div>':'')+'<p>По таймеру игра выберет соперника случайно</p>':'<p>Вопрос откроется после отсчёта</p>')
 }
 if(s.phase==='result')note=s.mod==='steal'?who+' забрали '+s.transfer+' у команды '+target:s.mod==='family'?'Оба ответа пары должны быть верными':s.mod==='cat'?'Вопрос достался команде '+target:'Изменение счёта команды '+who+' уже включает сюрприз';
 return '<p><b class="gold">'+mods[s.mod]+'</b> · '+note+'</p>'
}
function withImage(s,question){
 const image=s.picture&&(s.phase!=='buzz'||s.tv)?'<div class="picture"><img alt="Визуальная загадка" data-src="/picture?r='+encodeURIComponent(s.round)+'"></div>':'';
 return image?'<div class="visual">'+image+'<div class="clue">'+question+'</div></div>':question
}
function stage(){
 let s=S,k=s.kind,p=s.phase,control=s.id>=0,can=control&&!s.sent;
 if(p==='wager'){
  const own=s.team===s.opener;
  return '<div class="kicker">Сюрприз в ячейке · Фортуна</div>'+wheel()+'<h3>Ставят '+teamName(s.opener)+' · до '+s.cap+' очков</h3><p>18 красных · 18 чёрных · 1 зеро. За цвет выигрыш равен ставке, за зеро ×10. При промахе ставка сгорает. После рулетки отвечают все.</p>'+
  (own?(s.cap?betInput(s.cap).replace('от 0','от 1').replace('min="0"','min="1"')+'<div class="line">'+['Красное','Чёрное','Зеро'].map((name,i)=>btn(name,'roll',name,'color'+i)).join('')+'</div>':'')+btn('Без ставки →','roll','skip','quiet'):'<p>По таймеру перейдём к вопросу без ставки.</p>')
 }
 if(p==='spin')return '<h3>'+teamName(s.opener)+' · '+esc(s.choice)+'</h3>'+wheel()+'<div class="delayed"><h2>'+esc(s.solution)+'</h2><h3>'+(s.transfer>0?'+':'')+s.transfer+' очков</h3></div>';
 if(p==='modifier')return surprise();
 if(s.mod==='cat'&&s.team!==s.target)can=false;
 if(p==='end'){
 let winners=s.teams.filter((_,t)=>s.score[t]===Math.max(...s.score));
 return '<div class="winner">✦</div><h3>'+(winners.length>1?'Делят победу':'Победители')+'</h3><h2 class="gold">'+winners.map(esc).join(' · ')+'</h2><p>'+Math.max(...s.score)+' очков. С Новым годом!</p>'+(s.tv?btn('В лобби','reset'):'')
 }
 if(p==='board')return board();
 if(p==='veto')return veto();
 if(p==='warm')return '<h2>Пальцы на кнопку!</h2><p>Смотрите на телевизор. Кто нажмёт первым, получит 10 секунд на ответ.</p>';
 if(p==='buzz')return withImage(s,(s.tv?'<h2>'+esc(s.q)+'</h2>':'<h3>Вопрос на телевизоре</h3>')+(s.sent?'<h3>Попытка использована</h3>':s.buzzed?'<h3>Сигнал принят!</h3>':control?btn('ЗНАЕМ!','buzz','','buzzer'):'<p>Жмите кнопку на телефоне. Почти одновременно нажали несколько пар? Игра выберет одну из них случайно.</p>'));
 if(p==='solo'&&s.team!==s.leader)return withImage(s,'<h2>'+esc(s.q)+'</h2><h3>Отвечают '+teamName(s.leader)+'</h3><p>'+(s.tied?'Нажатия в пределах 0,2 с. Пару выбрал жребий. ':'')+'При промахе право ответа вернётся в игру.</p>');
 if(p==='intro')return '<h2>'+esc(s.who)+' показывает</h2><p>Партнёр угадывает. Без слов, звуков и букв. Задание увидит только тот, кто показывает.</p>'+(s.tv?btn('Начать','next'):'');
 if(p==='stake')return '<h3 class="gold">'+topic(s.title)+'</h3><h2>Сколько ставим на финал?</h2><p>Верный ответ прибавит ставку. Ошибка или пропуск её отнимет.</p>'+(can?betInput(s.score[s.team])+btn('Сделать ставку','wager'):s.sent?'<h3>Ставка принята</h3>':'')+progress();
 if(p==='result'){
 let details=k==='poll'?'<div class="line">'+s.opts.map((o,i)=>'<b>'+esc(o)+' · '+s.counts[i]+'</b>').join('')+'</div>':'';
 return (s.mod?surprise():'')+'<div class="stack"><div class="answer">'+esc(s.solution)+'</div>'+details+(k==='act'?'<h2>'+teamName(s.acting)+(s.delta[s.acting]?' +300':' +0')+'</h2>':answers())+'</div>'+(control?btn('Дальше  →','ready','','',s.ready.includes(s.team)):'<p>Две команды могут продолжить досрочно с телефонов</p>')
 }
 if(k==='act'){
 if(p==='judge')return '<h2>'+esc(s.solution)+'</h2><h3>Пара угадала?</h3>'+(can?'<div class="duo">'+btn('Да','answer',1)+btn('Нет','answer',0,'quiet')+'</div>':'')+progress();
 return s.secret?'<h2>'+esc(s.q)+'</h2>'+btn('Закончили','done'):'<h2>'+esc(s.who)+' показывает</h2><p>Угадывает партнёр из команды '+teamName(s.acting)+'</p>'
 }
 if(p==='judge')return '<h3>Ответ · '+esc(s.solution)+'</h3>'+answers()+'<p>Совпадения зачтутся сами. Отметьте верные варианты с опечатками.</p>'+(can?'<div class="stack">'+s.teams.map((_,t)=>t!==s.team&&s.revealed[t]?'<label><input style="width:auto;min-height:auto" type="checkbox" id="vote'+t+'"> Зачесть '+teamName(t)+'</label>':'').join('')+btn('Подтвердить','judge')+'</div>':'')+progress();
 let info={poll:p==='predict'?'Теперь парой угадайте самый популярный вариант':'Личное голосование. Отвечают все шестеро',join:'Два слова на рисунке склеены общими буквами',number:'Введите целое число. Побеждает ближайшая команда',final:control?'Ваша ставка · '+s.mine:'',blitz:p==='solo'?'Ваша очередь! Выберите один ответ.':'Всего 10 секунд'}[k]||'';
 const question=(s.mod?surprise():'')+'<h2>'+esc(s.q)+'</h2>'+(info?'<p>'+info+'</p>':'')+
 (s.sent?'<h3 class="ok">✓ Принято</h3>':
 (s.opts?.length?'<div class="choices">'+s.opts.map((o,i)=>{let txt='<i>'+'АБВГ'[i]+'</i>'+esc(o);return can?btn(txt,'answer',o):'<div>'+txt+'</div>'}).join('')+'</div>':can?'<div class="stack"><input id="answer" '+(k==='number'?'inputmode="numeric"':'')+' placeholder="Ответ команды" maxlength="48" autocomplete="off">'+btn('Ответить','send')+'</div>':''))+progress();
 return withImage(s,question)
}
function render(changed=false){
 const old=changed?[]:[...document.querySelectorAll('input, #slot')].map(e=>[e.id,e.value,e.checked,e===document.activeElement,e.selectionStart]);
 let s=S,live=!['lobby','end'].includes(s.phase);
 root.className=(s.tv?'':'mobile ')+(live&&!s.paused?'live phase-'+s.phase:'');
 const heading=s.phase==='veto'?'Финал · Вычёркиваем темы':s.kind==='final'?'Финал · '+topic(s.title):s.phase==='board'?'Раунд '+s.stage+' из 3':s.title?'Раунд '+s.stage+' · '+topic(s.title)+(s.kind==='blitz'?' ⚡':''):titles[s.kind]||'';
 let header='<header><b>'+(s.demo?'Репетиция':s.phase==='lobby'?'Праздничная студия':'Оливье на миллион')+'</b><div class="row">'+(s.tv?btn(sound?'Звук вкл':'Без звука','sound','','quiet')+btn('На весь экран','full','','quiet')+(live?btn(s.paused?'Продолжить':'Пауза','pause','','quiet'):''):s.id>=0?teamName(s.team):'')+'</div></header>';
 let body;
 if(s.phase==='lobby'||(!s.tv&&s.id<0))body=lobby();
 else if(s.paused)body=s.tv?'<div class="hero"><div class="panel stack"><h2>Пауза</h2><p>Чтобы сменить телефон, снова отсканируй код, выбери своё имя и введи четыре цифры рядом с ним.</p>'+btn('Продолжить','pause')+btn('Завершить игру','reset','','quiet')+'</div>'+joinPanel()+'</div>'+teams():'<div class="stage"><h2>Пауза</h2><p>Пульт подключён</p></div>';
 else body=scores()+(live?'<div class="spread" style="margin-bottom:.8rem"><b class="gold">'+heading+(s.price&&s.kind!=='final'?' · '+s.price:'')+'</b><span class="clock"></span></div>':'')+'<section class="stage">'+stage()+'</section>'+
 (live?'<footer><p>'+Math.max(0,s.num)+' / '+s.total+(s.demo?' · Ты играешь за первую пару':'')+'</p>'+(s.tv&&s.phase!=='intro'?btn(s.phase==='result'?'Дальше →':s.phase==='board'?'Случайный вопрос':s.phase==='veto'?'Убрать случайную тему':'Завершить этап','next','','quiet'):'')+(s.demo?btn('Выйти из демо','reset','','quiet'):'')+'</footer>':'');
 const prior=$('.picture img');
 root.innerHTML=header+body;
 const current=$('.picture img');
 if(current){
  if(prior&&prior.dataset.src===current.dataset.src)current.replaceWith(prior);
  else current.src=current.dataset.src;
 }
 if($('#art'))artwork();if($('#qr'))paintQR(s.urls[net]||s.urls[0]);
 for(let [id,v,c,f,pos] of old){
  const el=document.getElementById(id);if(!el)continue;el.value=v;el.checked=c;
  if(f){el.focus({preventScroll:true});if(pos!=null)el.setSelectionRange(pos,pos)}
 }
 clock()
}
function clock(){
 const e=$('.clock');if(!e)return;let v=Math.max(0,Math.ceil((finish-Date.now())/1000));e.textContent=v+' с';e.classList.toggle('danger',v<6)
}
root.onchange=e=>{if(e.target.id==='network'){net=+e.target.value;paintQR(S.urls[net])}};
root.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(S.tv)enableAudio();
 let {op,v}=b.dataset;
 if(op==='speed'){speed=!speed;render();return}
 if(op==='team'){team=+v;render();return}
 if(op==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Используй F11'));return}
 if(op==='sound'){sound=!sound;if(sound)cue({...S,phase:'result'});else silence();render();return}
 if(op==='actingOn'){actingOn=!actingOn;render();return}
 if(op==='extras'){extras=!extras;render();return}
 if(op==='ban'){
  const turn=S.round;
  if(!confirm('Вычеркнуть «'+topics[S.veto[+v]]+'»?'))return;
  return request('ban',v,{round:turn})
 }
 if(op==='rules')return alert('Три пары стартуют с 500 очками. В каждом из трёх раундов 13 тем по 5 вопросов. Цены растут от 100–500 до 300–1500. Пары по кругу выбирают ячейку с телефона. Отвечают все, идёт в зачёт первый ответ пары. Ошибка стоит очков только при ставке. В Шлакоблокуне склейте два слова, совместив общие буквы. Опечатку могут принять обе другие пары.\\n\\n⚡ В блице с кнопкой смотрите на ТВ. Нажатия в пределах 0,2 с решает жребий. В режиме «Блиц · все» у всех 10 секунд.\\n\\nВ 12 случайных ячейках каждого табло скрыты сюрпризы. В Фортуне ставит только открывшая ячейку пара, максимум 500, 1000 или 1500 в зависимости от раунда. Правила появятся до вопроса. Дополнительные конкурсы идут перед финалом. В финале вычёркивайте темы по очереди с телефонов. На оставшуюся тему все делают тайные ставки и отвечают.\\n\\nПосле таймера игра идёт дальше сама. Две пары могут ускорить переход. Пауза и восстановление телефона доступны на компьютере.');
 if(op==='join')return request(op,$('#name').value,{label:$('#label')?.value||'',team:String(team)});
 if(op==='recover')return request(op,$('#slot').value,{pin:$('#pin').value});
 if(op==='judge')return request('answer',[0,1,2].map(i=>$('#vote'+i)?.checked?'1':'0').join(''));
 if(op==='wager')return request('answer',$('#amount').value);
 if(op==='send')return request('answer',$('#answer').value);
 if(op==='roll')return request('roll',v,{bet:$('#amount')?.value||'0'});
 if(op==='answer')return request('answer',v);
 if(op==='reset'&&!S.demo&&!confirm('Завершить партию и вернуться в лобби?'))return;
 if(op==='remove'&&!confirm('Освободить место игрока?'))return;
 if(op==='next'&&!S.demo&&!['intro','result'].includes(S.phase)&&!confirm('Закончить этап досрочно?'))return;
 request(op,v)
};
root.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='answer')request('answer',e.target.value)};
async function poll(){await request();setTimeout(poll,document.hidden?1600:['warm','buzz','solo'].includes(S?.phase)?95:480)}
setInterval(clock,200);poll();document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
