const $=s=>document.querySelector(s),root=$('#root');
const titles={quiz:'Эрудиция',join:'Шлакоблокунь',retro:'Назад в 2007',movie:'Кино по деталям',truth:'Правда или бред',hot:'Взрослые 18+',box:'Чёрный ящик',blitz:'Блиц',music:'Музыкальный тур',poll:'Большинство',number:'Ближе всех',act:'Пантомима',fortune:'Фортуна',final:'Ва-банк'};
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
let speed=true;
let tvKey=location.hash.slice(1)||sessionStorage.getItem('tv')||'';
if(location.hash){sessionStorage.setItem('tv',tvKey);history.replaceState(null,'','/')}
let token=tvKey||localStorage.getItem('player')||'',S,stamp='',finish=0,net=0,team=0,sound=true,audioCtx,music,lock=false,feedback,lastRound='',seq=0;
function btn(title,op,v='',cls='',disabled=false){return '<button type="button" class="'+cls+'" data-op="'+op+'" data-v="'+esc(v)+'" '+(disabled?'disabled':'')+'>'+title+'</button>'}
function toast(msg){clearTimeout(feedback);$('#toast').textContent=msg;feedback=setTimeout(()=>$('#toast').textContent='',4000)}
function ding(win){
 if(!audioCtx||!sound)return;
 const t=audioCtx.currentTime,o=audioCtx.createOscillator(),gain=audioCtx.createGain();
 o.type='sine';o.frequency.value=win?740:450;o.frequency.exponentialRampToValueAtTime(win?1250:320,t+.16);
 gain.gain.setValueAtTime(.09,t);gain.gain.exponentialRampToValueAtTime(.001,t+.31);
 o.connect(gain);gain.connect(audioCtx.destination);o.start();o.stop(t+.32)
}
async function request(op='state',v='',extra={}){
 if(lock)return;let action=op!=='state';if(action)lock=true;
 const n=++seq;
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),4500);
 try{
  let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,v:String(v),token,round:S?.round||'',speed:speed?'on':'off',bet:'0',...extra}),signal:ctrl.signal});
  let s=await res.json();if(n!==seq)return;
  if(s.error){toast(s.error);return}
  if(s.token){token=s.token;localStorage.setItem('player',token);stamp='';return}
  if(tvKey&&!s.tv){sessionStorage.removeItem('tv');tvKey='';token=localStorage.getItem('player')||'';toast('Открой табло по ссылке из окна игры');return}
  if(!s.tv&&s.id<0&&token){localStorage.removeItem('player');token=''}
  S=s;finish=Date.now()+s.ms;
  const key=[s.rev,s.round,s.id,s.tv,s.paused,s.demo,s.tracks].join('/');
  if(stamp!==key){
   let changed=s.round!==lastRound;stamp=key;lastRound=s.round;
   if(changed&&music){music.pause();music=null}
   if(changed&&s.tv)ding(s.phase==='result');
   render(changed);
   if(changed)window.scrollTo(0,0);
  }
  if(music&&(!s.audio||s.phase!='play'||s.paused||!sound)){music.pause();music=null}
  if(s.tv&&s.audio&&s.phase==='play'&&!s.paused&&sound&&!music)playTrack()
 }catch(err){console.warn(err);toast('Нет связи с игрой. Переподключаемся…')}
 finally{clearTimeout(timeout);if(action){lock=false;setTimeout(()=>request(),60)}}
}
function playTrack(){
 if(music)music.pause();
 const current=music=new Audio('/audio?r='+encodeURIComponent(S.round));
 current.preload='auto';
 current.addEventListener('error',()=>toast('Не удалось открыть MP3. Нажми «Подсказка»'));
 current.addEventListener('loadedmetadata',()=>{
  if(current!==music||!sound||S.paused)return;
  let start=Number.isFinite(current.duration)?Math.min(50,Math.max(0,Math.min(current.duration-9,current.duration*.29))):0;
  current.currentTime=start;
  current.addEventListener('playing',()=>setTimeout(()=>current.pause(),8000),{once:true});
  current.addEventListener('timeupdate',()=>{if(current.currentTime>=start+8)current.pause()});
  current.play().catch(()=>toast('Нажми «Включить трек» на табло'))
 },{once:true});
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
 if(S.tv)return '<div class="hero"><div class="poster"><div class="kicker">Новогоднее шоу &nbsp; ✦ &nbsp; 2027</div><h1>ОЛИВЬЕ<span>на</span><em>МИЛЛИОН</em></h1><canvas id="art" width="840" height="800"></canvas><div class="cap">3 команды<br>6 игроков</div></div>'+joinPanel()+'</div>'+teams()+'<p style="margin-top:.7rem">Музыка · '+S.tracks+'/20 MP3. '+(S.tracks===20?'Оба сета готовы.':'Для недостающих треков включатся вопросы без звука.')+'</p>'+
 '<footer><div class="row">'+btn('Репетиция с ботами','demo','','quiet',!!S.users.length)+btn('Правила','rules','','quiet')+btn(speed?'Блиц · кнопка':'Блиц · все','speed','','quiet')+'</div><div class="row"><p>'+S.users.length+' из 6 в сборе</p>'+btn('Начать игру  →','start','','big',S.users.length!==6)+'</div></footer>';
 if(S.id>=0)return '<div class="stage"><div class="kicker">Ты в игре!</div><h2>'+esc(S.users[S.id].name)+'</h2><h3>'+teamName(S.team)+'</h3><p>На связи '+S.users.length+' из 6. Оставь эту вкладку открытой.</p>'+btn('Правила','rules','','quiet')+'</div>';
 if(S.demo)return '<p>Сейчас идёт репетиция на ноутбуке.</p>';
 if(S.phase!=='lobby')return '<div class="stack"><h2>Вернуться в игру</h2><p>Поставьте игру на паузу с ноутбука. Рядом с твоим именем появится код.</p><select id="slot">'+S.users.map((u,i)=>'<option value="'+i+'">'+esc(u.name)+'</option>').join('')+'</select><input id="pin" inputmode="numeric" placeholder="Код из 4 цифр">'+btn('Вернуться','recover')+'</div>';
 let counts=S.teams.map((_,t)=>S.users.filter(u=>u.team==t).length);
 if(counts[team]===2)team=counts.findIndex(n=>n<2);
 return '<div class="stack"><h2>Выбери команду</h2>'+S.teams.map((name,t)=>btn(esc(name)+' · '+counts[t]+'/2','team',t,team==t?'selected':'quiet',counts[t]==2)).join('')+
 (team<0?'<p>Все места заняты. На табло можно убрать лишнего игрока.</p>':'<label>Твоё имя<input id="name" maxlength="18" placeholder="Как тебя зовут?"></label>'+(counts[team]===0?'<label>Название команды<input maxlength="22" id="label" placeholder="'+esc(S.teams[team])+'"></label>':'')+btn('Войти в игру','join'))+'</div>'
}
function scores(){return '<div class="scores '+(S.kind==='fortune'&&S.phase==='result'?'delayed':'')+'">'+S.teams.map((n,t)=>'<div class="score t'+t+'"><span>'+esc(n)+'</span><strong>'+S.score[t]+'</strong></div>').join('')+'</div>'}
function board(){
 let n=S.columns||5;
 return '<h3>Выбирают '+teamName(S.turn)+'</h3><div class="board" style="--cols:'+n+'">'+S.board.map((c,i)=>(i%n===0?'<b>'+titles[c.kind]+'</b>':'')+(S.used.includes(i)?'<span class="used">✓</span>':btn(c.value,'pick',i,'',!S.demo&&S.turn!==S.team))).join('')+'</div><p>Первый ответ пары идёт в зачёт. Блиц '+(S.speed?'играем на скорость.':'играем все вместе.')+'</p>'
}
function wheel(){return '<div class="wheelbox"><div class="wheel '+(S.spin>=0?'spin':'')+'" style="--angle:'+(1440-(S.spin+.5)*360/37)+'deg"></div></div>'}
function betInput(max){return '<label>Ставка от 0 до '+max+'<input id="amount" type="number" inputmode="numeric" min="0" max="'+max+'" value="'+Math.min(100,max)+'"></label>'}
function progress(){
 let poll=S.kind==='poll'&&S.phase==='play';
 return '<div class="line">'+(poll?'<span class="pill">Проголосовали '+S.submitted.length+' / 6</span>':S.teams.map((_,t)=>'<span class="pill">'+teamName(t)+(S.submitted.includes(t)?' ✓':' ···')+'</span>').join(''))+'</div>'
}
function answers(){return '<div class="res stack">'+S.teams.map((_,t)=>'<div class="spread">'+teamName(t)+'<b>'+esc(S.revealed[t]||'Пропуск')+'</b>'+(S.phase==='result'?'<strong class="'+(S.delta[t]<0?'danger':'ok')+'">'+(S.delta[t]>0?'+':'')+S.delta[t]+'</strong>':'')+'</div>').join('')+'</div>'}
function stage(){
 let s=S,k=s.kind,p=s.phase,control=s.id>=0,can=control&&!s.sent;
 if(p==='end'){
 let winners=s.teams.filter((_,t)=>s.score[t]===Math.max(...s.score));
 return '<div class="winner">✦</div><h3>'+(winners.length>1?'Делят победу':'Победители')+'</h3><h2 class="gold">'+winners.map(esc).join(' · ')+'</h2><p>'+Math.max(...s.score)+' очков. С Новым годом!</p>'+(s.tv?btn('В лобби','reset'):'')
 }
 if(p==='board')return board();
 if(p==='warm')return '<h2>Пальцы на кнопку!</h2><p>Смотрите на телевизор. Кто нажмёт первым, получит 10 секунд на ответ.</p>';
 if(p==='buzz')return (s.tv?'<h2>'+esc(s.q)+'</h2>':'<h3>Вопрос на телевизоре</h3>')+(s.sent?'<h3>Попытка использована</h3>':s.buzzed?'<h3>Сигнал принят!</h3>':control?btn('ЗНАЕМ!','buzz','','buzzer'):'<p>Жмите кнопку на телефоне. Почти одновременно нажали несколько пар? Игра выберет одну из них случайно.</p>');
 if(p==='solo'&&s.team!==s.leader)return '<h2>'+esc(s.q)+'</h2><h3>Отвечают '+teamName(s.leader)+'</h3><p>'+(s.tied?'Нажатия в пределах 0,2 с. Пару выбрал жребий. ':'')+'При промахе право ответа вернётся в игру.</p>';
 if(p==='intro')return '<h2>'+esc(s.who)+' показывает</h2><p>Партнёр угадывает. Без слов, звуков и букв. Задание увидит только тот, кто показывает.</p>'+(s.tv?btn('Начать','next'):'');
 if(p==='stake')return '<h2>Сколько ставим на финал?</h2><p>Верный ответ прибавит ставку. Ошибка или пропуск её отнимет.</p>'+(can?betInput(s.score[s.team])+btn('Сделать ставку','wager'):s.sent?'<h3>Ставка принята</h3>':'')+progress();
 if(p==='result'){
 let details=k==='poll'?'<div class="line">'+s.opts.map((o,i)=>'<b>'+esc(o)+' · '+s.counts[i]+'</b>').join('')+'</div>':'';
 return (k==='fortune'?wheel():'')+'<div class="stack '+(k==='fortune'?'delayed':'')+'"><div class="answer">'+esc(s.solution)+'</div>'+details+(k==='act'?'<h2>'+teamName(s.acting)+(s.delta[s.acting]?' +300':' +0')+'</h2>':answers())+'</div>'+(control?btn('Дальше  →','ready','','',s.ready.includes(s.team)):'<p>Две команды могут продолжить досрочно с телефонов</p>')
 }
 if(k==='act'){
 if(p==='judge')return '<h2>'+esc(s.solution)+'</h2><h3>Пара угадала?</h3>'+(can?'<div class="duo">'+btn('Да','answer',1)+btn('Нет','answer',0,'quiet')+'</div>':'')+progress();
 return s.secret?'<h2>'+esc(s.q)+'</h2>'+btn('Закончили','done'):'<h2>'+esc(s.who)+' показывает</h2><p>Угадывает партнёр из команды '+teamName(s.acting)+'</p>'
 }
 if(p==='judge')return '<h3>Ответ · '+esc(s.solution)+'</h3>'+answers()+'<p>Совпадения зачтутся сами. Отметьте верные варианты с опечатками.</p>'+(can?'<div class="stack">'+s.teams.map((_,t)=>t!==s.team&&s.revealed[t]?'<label><input style="width:auto;min-height:auto" type="checkbox" id="vote'+t+'"> Зачесть '+teamName(t)+'</label>':'').join('')+btn('Подтвердить','judge')+'</div>':'')+progress();
 let info={poll:p==='predict'?'Теперь парой угадайте самый популярный вариант':'Личное голосование. Отвечают все шестеро',join:'Два слова на рисунке склеены общими буквами',number:'Введите целое число. Побеждает ближайшая команда',fortune:'18 красных · 18 чёрных · 1 зеро. Прибыль ×1 или ×10 за зеро. Ошибка отнимает ставку.',final:control?'Ваша ставка · '+s.mine:'',blitz:p==='solo'?'Ваша очередь! Выберите один ответ.':'Всего 10 секунд'}[k]||'';
 return (k==='fortune'?wheel():'')+(s.picture?'<div class="picture"><img alt="Визуальная загадка" src="/picture?r='+encodeURIComponent(s.round)+'"><h3>'+esc(s.q)+'</h3></div>':'<h2>'+esc(s.q)+'</h2>')+(info?'<p>'+info+'</p>':'')+(s.audio&&s.tv?'<div class="line">'+btn('Включить трек','play','','quiet')+btn('Подсказка','hint','','quiet')+'</div><p id="hint" hidden>'+esc(s.hint)+'</p>':'')+
 (s.sent?'<h3 class="ok">✓ Принято</h3>':(k==='fortune'&&can?betInput(Math.min(s.score[s.team],300)):'')+
 (s.opts?.length?'<div class="choices">'+s.opts.map((o,i)=>{let txt='<i>'+'АБВГ'[i]+'</i>'+esc(o);return can?btn(txt,'answer',o):'<div>'+txt+'</div>'}).join('')+'</div>':can?'<div class="stack"><input id="answer" '+(k==='number'?'inputmode="numeric"':'')+' placeholder="Ответ команды" maxlength="48" autocomplete="off">'+btn('Ответить','send')+'</div>':''))+progress()
}
function render(changed=false){
 const old=changed?[]:[...document.querySelectorAll('input, #slot')].map(e=>[e.id,e.value,e.checked,e===document.activeElement,e.selectionStart]);
 let s=S,live=!['lobby','end'].includes(s.phase);
 root.className=s.tv?'':'mobile';
 let header='<header><b>'+(s.demo?'Репетиция':s.phase==='lobby'?'Праздничная студия':'Оливье на миллион')+'</b><div class="row">'+(s.tv?btn(sound?'Звук вкл':'Без звука','sound','','quiet')+btn('На весь экран','full','','quiet')+(live?btn(s.paused?'Продолжить':'Пауза','pause','','quiet'):''):s.id>=0?teamName(s.team):'')+'</div></header>';
 let body;
 if(s.phase==='lobby'||(!s.tv&&s.id<0))body=lobby();
 else if(s.paused)body=s.tv?'<div class="hero"><div class="panel stack"><h2>Пауза</h2><p>Чтобы сменить телефон, снова отсканируй код, выбери своё имя и введи четыре цифры рядом с ним.</p>'+btn('Продолжить','pause')+btn('Завершить игру','reset','','quiet')+'</div>'+joinPanel()+'</div>'+teams():'<div class="stage"><h2>Пауза</h2><p>Пульт подключён</p></div>';
 else body=scores()+(live?'<div class="spread" style="margin-bottom:.8rem"><b class="gold">'+(titles[s.kind]||'Выбор вопроса')+(s.set?' · Сет '+s.set+'/2':'')+(s.price&&s.kind!=='final'?' · '+s.price:'')+'</b><span class="clock"></span></div>':'')+'<section class="stage">'+stage()+'</section>'+
 (live?'<footer><p>'+Math.max(0,s.num)+' / '+s.total+(s.demo?' · Играй за первую пару, выбирай любую ячейку':'')+'</p>'+(s.tv&&s.phase!=='intro'?btn(s.phase==='result'?'Дальше →':'Завершить этап','next','','quiet'):'')+(s.demo?btn('Выйти из демо','reset','','quiet'):'')+'</footer>':'');
 root.innerHTML=header+body;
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
 if(S.tv&&!audioCtx&&window.AudioContext)audioCtx=new AudioContext();
 let {op,v}=b.dataset;
 if(op==='speed'){speed=!speed;render();return}
 if(op==='team'){team=+v;render();return}
 if(op==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Используй F11'));return}
 if(op==='sound'){sound=!sound;render();return}
 if(op==='hint'){$('#hint').hidden=false;return}
 if(op==='play'){sound=true;playTrack();return}
 if(op==='rules')return alert('Три пары стартуют с 500 очками. Вопросы от 100 до 500 выбирают по кругу. В «Блице» можно выбрать режим с кнопкой или играть всем вместе. При нажатиях в пределах 0,2 с решает жребий. В паре засчитывается первый ответ. За ошибку очки не снимаются, кроме ставок. В «Большинстве» сначала голосует каждый, затем пара угадывает итог. За ничью баллы получают все лидеры.\n\nПосле таймера игра идёт дальше сама. Две пары могут ускорить переход. Пауза и восстановление телефона доступны на компьютере.');
 if(op==='join')return request(op,$('#name').value,{label:$('#label')?.value||'',team:String(team)});
 if(op==='recover')return request(op,$('#slot').value,{pin:$('#pin').value});
 if(op==='judge')return request('answer',[0,1,2].map(i=>$('#vote'+i)?.checked?'1':'0').join(''));
 if(op==='wager')return request('answer',$('#amount').value);
 if(op==='send')return request('answer',$('#answer').value);
 if(op==='answer')return request('answer',v,{bet:$('#amount')?.value||'0'});
 if(op==='reset'&&!S.demo&&!confirm('Завершить партию и вернуться в лобби?'))return;
 if(op==='remove'&&!confirm('Освободить место игрока?'))return;
 if(op==='next'&&!S.demo&&!['intro','result'].includes(S.phase)&&!confirm('Закончить этап досрочно?'))return;
 request(op,v)
};
root.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='answer')request('answer',e.target.value)};
async function poll(){await request();setTimeout(poll,document.hidden?1600:['warm','buzz','solo'].includes(S?.phase)?95:480)}
setInterval(clock,200);poll();document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
