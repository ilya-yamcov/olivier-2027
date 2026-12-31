// Оливьер. Clip order matches the embedded 16 kHz voice bank.
const lines=[
 "Добрый вечер! Я Оливьер. Единственный салат, которому сегодня дадут слово.",
 "Вас шестеро, меня тазик. По весу команды примерно равны. С наступающим!",
 "У каждой пары по пятьсот очков. Раундов три. В третьем цены вырастут втрое. Как на такси после курантов.",
 "По очереди выбирайте на телефоне тему и цену. Вопрос увидят все. Отвечать тоже могут все три пары.",
 "Договоритесь, кто жмёт. Я приму первый ответ пары. Фразу «блин, я же говорил» я не принимаю.",
 "За правильный ответ получаете цену вопроса. За обычную ошибку ничего не сниму. Я салат, а не банк.",
 "В блице смотрите на телевизор. Жмите «Знаем» на телефоне. Кто быстрее, у того десять секунд на ответ. Ошиблись? Шанс переходит дальше.",
 "В блице отвечают все. У вас десять секунд. Это примерно одно семейное «ну ты чё».",
 "В некоторых клетках сюрприз. Кот, ограбление, рулетка. Что делать, покажу на экране. Если просят ставку, её можно потерять.",
 "Когда увидите результат, две пары могут нажать «Дальше». Или просто подождите, я сам переключу.",
 "Перед финалом будут опросы и вопросы на число. Ближайший ответ заберёт очки.",
 "А ещё будет пантомима. Один показывает без слов, второй угадывает. Как в гостях, когда уже пора домой.",
 "В финале вычёркивайте темы по очереди. Останется одна. Делайте тайную ставку. Угадали, прибавлю её. Промахнулись, вычту.",
 "Ну всё. Телефоны в руки, вилки на стол. Особенно ты, с краю. Я тебя вижу.",
 "Это репетиция. Вы играете за первую пару, я за остальных пятерых. Вполне нормальное у меня состояние.",
 "Первый раунд! Начнём культурно. Слово «хрен» пока овощ.",
 "Второй раунд! Цены вдвое выше. Я, кстати, тоже уже два.",
 "Третий раунд. Так. Табло, сука, стой ровно.",
 "Кот в мешке! Решайте, кому его всучить.",
 "Кому кота? Лоток в комплект не входит.",
 "Отдайте вопрос друзьям. Дружба была хорошая.",
 "Ветеринара не зовите. Кот просто охренел.",
 "Мяу. Блин, я за него ответил.",
 "Кот, вылезай. Я теперь в мешке посплю.",
 "Ограбление! Выбирайте, к кому ломимся.",
 "Это налёт. Всем оставаться за столом.",
 "Улыбаемся. Нас пишет домофон.",
 "Сначала выберите жертву. Потом делайте вид, что случайно.",
 "Руки вверх! Кроме тех, кто держит тарелки.",
 "Лица закройте! Я уже в салате.",
 "Отвечайте оба. Каждый со своего телефона.",
 "Семейный подряд! Проверим, кто кого слушал.",
 "Два верных ответа. Одного «да, дорогая» мало.",
 "Проверка брака. По телефону. Бесплатно.",
 "Оба жмите! За двоих я уже выпил.",
 "Семейный подряд. Господи, храни этот брак.",
 "Тысяча сверху! Бухгалтерия отвернулась.",
 "Премия! Даже служебку писать не пришлось.",
 "Плюс косарь. Шампанское за ваш счёт.",
 "Тысяча! Налоги потом как-нибудь.",
 "Да держите косарь. Всё равно не мой.",
 "Кто тут заказывал бабки? Я принёс.",
 "Штраф! Камера на гирлянде работает.",
 "Минус из бюджета. Чек нужен?",
 "Списываем очки. Очень жаль. Почти.",
 "Вот и приехали. А я говорил, такси дорогое.",
 "Я чё-то нажал. Ой, блядь. Штраф.",
 "Деньги ушли. Я им помахал.",
 "Фортуна! Можно и без ставки. Я потом никому не скажу.",
 "Красное, чёрное или здравый смысл?",
 "Рулетка. У меня дядя так дачу продал.",
 "Ну, кто тут верил в знаки? Вот круглый.",
 "Ставьте по силам. Мне уже и без колеса весело.",
 "Я сейчас отвернусь. Меня с этого круга укачивает.",
 "Сработало! Финансовый план на год готов.",
 "Выиграли! А я уже речь утешительную выучил.",
 "В плюсе. У меня аж горошина выпала.",
 "Красавцы! Кассу не переворачиваем.",
 "Отдайте им очки! Только не мои, я в них вижу.",
 "Да вы ж мои золотые! Обнимите колесо!",
 "Ставка сгорела. Зато как крутилась.",
 "Казино благодарит вас за ремонт.",
 "Зато будет что скрывать от родителей.",
 "Деньги на ветер. А ветер вон довольный.",
 "Блин. Колесо я больше домой не приглашу.",
 "Да ёб твою... Красиво было, правда?",
 "Финал! По очереди вычёркивайте темы. Одну оставьте. Я серьёзно.",
 "Ставки втайне. Соседу в телефон не лезем. Там вообще может быть всякое.",
 "Ставки посчитаны. У кого там валидол? Мне. Я переживал.",
 "У нас есть победители! Вам приз. Можно завтра не мыть тазик. С Новым годом!",
 "Ничья! Делите славу поровну. И последний бутерброд тоже. С Новым годом!",
 "Без слов! Если вы так и дома общаетесь, у вас преимущество.",
 "Сейчас один из вас превратится в очень странную гифку.",
 "Я тоже показываю. Я изображаю трезвого.",
 "Проверьте опечатки у соседей. Точный ответ я засчитаю сам.",
 "Две другие пары решают, опечатка это или новое слово.",
 "Тут я буквам уже не доверяю. Гляньте сами.",
 "Ох, склеили! Я так глаза утром разлепляю.",
 "Новое слово есть. Теперь попробуйте склонять.",
 "Шикарное слово. Завтра назову так кота. Если вспомню.",
 "Антракт. Пересчитаю горошек.",
 "Пауза. Кто идёт на кухню, присмотрите там за моими.",
 "Так. Я на минутку прилягу в холодильник.",
 "Все вернулись? Продолжаем.",
 "А вот и вы. Я тут чуть плёнкой не покрылся.",
 "Кто выключил свет? А. Это очки. Погнали!",
 "Единогласное решение. Все ошиблись.",
 "Зато ни одна пара не ушла в отрыв. Очень тактично.",
 "Вопрос снимается. Вместе с моей верой в вас.",
 "Три пары. Шесть человек. И ни одного подозрения, что ответ вот этот?",
 "Ладно. Договоримся, что это была проверка кнопок.",
 "Приз за правильный ответ остаётся у меня.",
 "Такой тишины я ждал, когда меня резали.",
 "Ничего страшного. Этот кусок можно будет вырезать.",
 "А вы точно на один и тот же вопрос отвечали?",
 "Есть идея. Следующий ответ пусть выбирает тот, кто молчал.",
 "На всякий случай напомню. Правильный вариант там тоже есть.",
 "Шесть взрослых людей сейчас сделали вид, что им просто по приколу.",
 "Тут даже у меня ложка опустилась.",
 "Хорошо сидим. Плохо отвечаем, но хорошо сидим.",
 "Звонок другу не поможет. Он тоже за этим столом.",
 "У кого там был правильный ответ, но его переубедили? Моргните.",
 "Бля. Давайте сделаем вид, что я вообще не спрашивал.",
 "Шесть голов. И все, сука, заняты закуской.",
 "Щас бы умного кого-нибудь сюда. Минут на пять.",
 "А я ведь весь вечер думал, что это я поплыл.",
 "Вот этот момент запомним. Хотя хрен там, конечно.",
 "Господи, да дайте уже ёлке попробовать!",
 "Я знал. Я просто забыл, что знал. Вы тоже, да?",
 "Ноль! Красивый, круглый. Как я до праздников.",
 "Все три пары! Это сейчас была разминка, да?",
 "Шесть человек согласны друг с другом. Запишите дату.",
 "У всех верно. Даже неловко было спрашивать.",
 "Очки всем! Никто даже не успел обидеться.",
 "У нас за столом подозрительно много образованных людей.",
 "Молодцы. С этим вопросом я, видимо, продешевил.",
 "Все угадали! Вы там в общий чат ответ скинули?",
 "И эти знают, и те знают. Да откуда вы все знаете?",
 "Синхронно! В бассейне за такое медаль дают.",
 "У всех плюс. Очень дорогой получился вопрос.",
 "Я бы хлопал, но у меня только ложка.",
 "Коллективный разум работает. Ничего пока не трогайте.",
 "Да ну на хрен! Все трое! В смысле шестеро.",
 "Умные какие. А кто тогда куртку в ванну положил?",
 "За такой ответ я бы вас расцеловал. Но я с луком.",
 "Да вы ж гении, блин. А с виду нормальные.",
 "Так, а чей это корпоратив? Академии наук?",
 "У всех правильно. Я аж на секунду протрезвел. Всё, прошло.",
 "Одна пара знала. Остальные теперь тоже знают.",
 "Есть правильный ответ! В единственном экземпляре.",
 "Вот кто сегодня будет объяснять правила настолок.",
 "Две пары сейчас очень внимательно изучают скатерть.",
 "У нас за столом обнаружены эксперты. Пока только двое.",
 "Кому-то одному за этим столом только что сказали «видишь!».",
 "Одна пара в плюсе. Остальные четверо срочно вспомнили, что тоже так хотели.",
 "Вот эту пару завтра берём на викторину. Остальных тоже, кто-то же должен шуметь.",
 "Да как вы вообще до этого додумались?",
 "Кто-то сейчас получит право выбирать сериал на неделю.",
 "Одна пара вытащила. Берегите их, они нам ещё нужны.",
 "Двое знали. Четверо проверяли, не врут ли они.",
 "Нашлись-таки два трезвых человека. Или один с двумя телефонами.",
 "Вот эти двое поедут домой на коне. Коня ищите сами.",
 "Одна пара! Снимите кто-нибудь этот момент, они завтра не поверят.",
 "Чёрт, я даже горжусь. Хотя мы с вами знакомы всего один тазик.",
 "Двое справились. Вам доверим ключи от квартиры. От чьей, потом решим.",
 "Обалдеть. Я б сам не ответил. А у меня ответ написан.",
 "Две пары берут очки. Третья берёт паузу.",
 "Две пары правы. У третьей независимое мнение.",
 "Четверо довольны. Двое требуют показать источник.",
 "Одна пара решила сохранить интригу. Спасибо.",
 "Две пары справились. Третьей предлагаю сменить того, кто жмёт.",
 "У двоих сейчас начнётся маленькое семейное расследование.",
 "Две пары в плюсе. Есть ещё одно место, запись открыта.",
 "Одна пара смотрит на экран с таким недоверием. Я проверял!",
 "Угадали почти все. Почти, не расстраивайтесь.",
 "Две пары молодцы. Остальные тоже красивые.",
 "Четверо молодцы! Кого обнять из оставшихся?",
 "Одной паре не наливать. В смысле, не подсказывать.",
 "Две пары в плюсе. А вы двое, пойдёмте ко мне, у меня горошек.",
 "Блин, почти хором! Один голос из зала, конечно, дал джазу.",
 "Двое не угадали. Не ссорьтесь, валите всё на меня.",
 "Смена лидера! Запомните, как сейчас сидите. Вдруг это работает.",
 "Первое место переехало. Бывшим хозяевам просьба сдать ключи.",
 "Новый лидер! Вот так тихо, без поворотника.",
 "Смотрите на счёт. Пока мы тут болтали, наверху поменялась власть.",
 "А на первом месте уже другие. У вас там проходной двор?",
 "Так, стоп. Кто был первый? Уже не вы? Ни хрена себе!",
 "Три подряд! Наконец-то нашёлся повод достать хорошие бокалы.",
 "Третий верный ответ подряд. Это уже система.",
 "Три подряд. Вы там хоть иногда сомневайтесь для приличия.",
 "Три раза подряд! Да что ж вам в школе за такое ставили?",
 "Хет-трик, мать его! Я всегда мечтал так сказать.",
 "Три подряд. Или я опять один ответ три раза прочитал?"
];
const takes={"hello":[0,1],"welcome":[2,3,4,5],"fast":[6],"slow":[7],"tricks":[8,9],"extra":[10],"mime":[11],"outro":[12,13],"demo":[14],"board":[15,16,17],"cat":[18,19,20,21,22,23],"steal":[24,25,26,27,28,29],"family":[30,31,32,33,34,35],"bonus":[36,37,38,39,40,41],"loss":[42,43,44,45,46,47],"wheel":[48,49,50,51,52,53],"win":[54,55,56,57,58,59],"lose":[60,61,62,63,64,65],"veto":[66],"stake":[67],"final":[68],"end":[69],"draw":[70],"intro":[71,72,73],"judge":[74,75,76],"join":[77,78,79],"pause":[80,81,82],"resume":[83,84,85],"none1":[86,87,88,89,90,91,92,93],"none2":[94,95,96,97,98,99,100,101],"none3":[102,103,104,105,106,107,108,109],"all1":[110,111,112,113,114,115],"all2":[116,117,118,119,120,121],"all3":[122,123,124,125,126,127],"one1":[128,129,130,131,132,133],"one2":[134,135,136,137,138,139],"one3":[140,141,142,143,144,145],"two1":[146,147,148,149,150],"two2":[151,152,153,154,155],"two3":[156,157,158,159,160],"lead":[161,162,163,164,165,166],"run":[167,168,169,170,171,172]};

let mode=['voice','text','off'].find(m=>m===localStorage.getItem('olivierMode'))||'voice';
let classic=localStorage.getItem('olivierVoice')==='classic';
function subtitle(id){
 return !classic&&id===17?'Так… Табло, сука, стой ровно. Третий раунд!':lines[id]
}
function voiceButton(){
 return btn(classic?'Голос · 2.2':'Голос · новый','voiceSwap','','quiet')
}
let opening=null,speech=null,screen='',mood='',caption='',artFrame=0;
let memory;
function resetComic(){
 memory={stage:0,seen:new Set(),streak:[0,0,0],next:0,veto:false};
}
resetComic();
function scriptFor(demo){
 return [ ...takes.hello, ...(demo?takes.demo:[
  ...takes.welcome,...(speed?takes.fast:takes.slow),...takes.tricks,
  ...(extras?takes.extra:[]),...(actingOn?takes.mime:[]),...takes.outro
 ])]
}
function modeButton(){
 return btn({voice:'Оливьер · голос',text:'Оливьер · текст',off:'Оливьер · выкл'}[mode],'comic','','quiet')
}
function portrait(){
 return '<canvas id="comic" width="840" height="800" aria-label="Оливьер"></canvas>'
}
function openingView(){
 const {i,ids,op,hold}=opening;
 return '<section class="curtain"><div class="spotlight">'+portrait()+'<b>Оливьер</b></div>'+
 '<div class="monologue"><div class="spread"><span class="kicker">'+(opening.sample?'Проба голоса · Раунд '+(i+1):(i<2?'Добро пожаловать':op==='demo'?'Репетиция':'Как играть'))+'</span><small>'+(i+1)+' / '+ids.length+'</small></div>'+
 '<h2>'+esc(subtitle(ids[i]))+'</h2><div class="beats">'+ids.map((_,j)=>'<i class="'+(j<=i?'lit':'')+'"></i>').join('')+'</div>'+
 '<div class="row">'+btn('Сначала','speech','first','quiet')+btn(hold?'Продолжить':'Пауза','speech','hold','quiet')+
 btn(i===ids.length-1?(op?'Начать':'В лобби'):'Дальше →','speech','next')+'</div></div></section>'+
 '<footer><p>Оливье на миллион · Новогоднее шоу</p>'+btn(op?'Пропустить вступление →':'В лобби','speech','skip','quiet')+'</footer>'
}
function openingCue(action){
 const o=opening;
 if(!o)return;
 stopVoice();
 if(action==='hold')o.hold=!o.hold;
 else {o.hold=false;o.i=action==='first'?0:action==='skip'?o.ids.length:o.i+1}
 if(o.i>=o.ids.length){
  opening=null;render();
  if(o.op)request(o.op);
  return
 }
 mood=o.sample?'board':o.i<2?'hello':'explain';
 render();
 if(!o.hold)playOpening()
}
function playOpening(){
 const {sample,i,ids}=opening;
 say(ids[i],sample?i+1:1,0,()=>openingCue('next'))
}
function stopVoice(){
 const old=speech;speech=null;
 if(!old)return;
 clearTimeout(old.timeout);
 old.abort.abort();
 if(old.src){old.src.onended=null;old.src.stop();old.src.disconnect()}
}
function decodeVoice(bytes,ctx){
 const pcm=new Uint8Array(bytes),buffer=ctx.createBuffer(1,pcm.length,16000);
 const out=buffer.getChannelData(0);
 const levels=Array.from({length:256},(_,i)=>.91*Math.sign(i-128)*(256**(Math.abs(i-128)/127)-1)/255);
 for(let i=0;i<pcm.length;i++)out[i]=levels[pcm[i]];
 return buffer
}
async function say(id,stage,delay=0,done){
 stopVoice();
 const speechNow=speech={abort:new AbortController(),start:Date.now()+delay};
 function end(){
  if(speech!==speechNow)return;
  stopVoice();
  if(done)done()
 }
 // The text always advances, including when a device has blocked audio.
 speechNow.timeout=setTimeout(end,delay+Math.max(3000,lines[id].length*67+750));
 if(!sound||mode!=='voice'||!audioCtx)return;
 if(audioCtx.state==='suspended'){
  try{await audioCtx.resume()}catch{return}
  if(speech!==speechNow)return
 }
 if(audioCtx.state!=='running')return;
 try{
  const res=await fetch((classic?'/voice/':'/stage-voice/')+id,{signal:speechNow.abort.signal});
  if(!res.ok)throw Error('voice');
  const bytes=await res.arrayBuffer();
  if(speech!==speechNow)return;
  const src=speechNow.src=audioCtx.createBufferSource();
  const buffer=src.buffer=decodeVoice(bytes,audioCtx);
  const t=audioCtx.currentTime+Math.max(0,(speechNow.start-Date.now())/1000);
  // Each take has its own delivery. The lip movement uses the same clock as the audio.
  if(classic){
   const rate=[1,1.02,.985,.94][stage];
   src.playbackRate.value=rate;
   speechNow.rate=rate;
   if(stage===3){
    src.playbackRate.setValueAtTime(rate,t+buffer.duration*.75);
    src.playbackRate.linearRampToValueAtTime(.875,t+buffer.duration)
   }
  }
  speechNow.at=t;speechNow.samples=buffer.getChannelData(0);
  src.connect(audioCtx.destination);
  src.onended=()=>{if(speech===speechNow){speechNow.timeout=setTimeout(end,260)}};
  src.start(t);
  clearTimeout(speechNow.timeout);
  speechNow.timeout=setTimeout(end,delay+1500+buffer.duration*1200)
 }catch(e){if(speech===speechNow&&done)toast('Не удалось включить голос. Продолжаем с текстом.')}
}
function mouth(){
 const a=speech;
 if(!a||Date.now()<a.start)return 0;
 if(!a.samples)return .5+.42*Math.sin(Date.now()*.025);
 let from=Math.floor((audioCtx.currentTime-a.at)*16000*(a.rate||1)),power=0;
 for(let j=from-400;j<from+320;j+=4)power+=(a.samples[j]||0)**2;
 return Math.min(1,Math.sqrt(power)*.85)
}
function chooseLine(key,stage){
 const ids=takes[key];
 const block=ids.length===6&&!/^(one|all)\d$/.test(key)?2:ids.length===3&&key!=='intro'?1:0;
 const pool=block?ids.slice((stage-1)*block,stage*block):ids;
 const fresh=pool.filter(i=>!memory.seen.has(i));
 if(!fresh.length){
  if(!['pause','resume','intro','join','judge'].includes(key))return;
  return pool[0]
 }
 const id=fresh[Math.floor(Math.random()*fresh.length)];
 memory.seen.add(id);return id
}
function resultJoke(s){
 if(s.kind==='final')return 'final';
 if(!['quiz','join','blitz'].includes(s.kind)||s.mod){
  memory.streak.fill(0);return ''
 }
 const wins=s.delta.filter(d=>d>0).length;
 const leaders=a=>a.map((v,i)=>v===Math.max(...a)?i:-1).filter(i=>i>=0);
 const before=leaders(s.score.map((n,t)=>n-s.delta[t])),after=leaders(s.score);
 memory.streak=memory.streak.map((n,t)=>s.delta[t]>0?n+1:0);
 if(!s.demo&&s.num<memory.next)return '';
 if(after.length===1&&!before.includes(after[0]))return 'lead';
 if(memory.streak.includes(3))return 'run';
 if(s.kind==='join'&&wins)return 'join';
 if(s.kind==='blitz'&&wins)return '';
 return ['none','one','two','all'][wins]+s.stage
}
function react(s){
 if(!s.tv)return;
 const id=[s.demo,s.round,s.paused].join('/');
 if(id===screen)return;
 const wasPaused=screen.endsWith('/true');
 screen=id;
 if(s.phase==='lobby'&&opening)return;
 stopVoice();opening=null;caption='';mood='';
 if(s.phase==='lobby'){resetComic();return}
 let key='',delay=240;
 if(s.paused)key='pause';
 else if(s.phase==='end')key=s.score.filter(n=>n===Math.max(...s.score)).length>1?'draw':'end';
 else if(s.phase==='board'&&s.progress===0&&memory.stage!==s.stage){
  memory.stage=s.stage;key='board';memory.streak.fill(0)
 }
 else if(s.phase==='modifier'||s.phase==='wager'){key=s.mod;delay=520}
 else if(s.phase==='spin'){key=s.transfer>0?'win':'lose';delay=2510}
 else if(s.phase==='veto'&&!memory.veto){key='veto';memory.veto=true}
 else if(s.phase==='result')key=resultJoke(s);
 else if(s.phase==='stake'||s.phase==='intro')key=s.phase;
 else if(s.phase==='judge'&&s.kind==='join')key='judge';
 else if(wasPaused&&s.phase==='board')key='resume';
 if(mode==='off'||!key)return;
 if(s.phase==='modifier'||s.phase==='wager')memory.next=s.num+2;
 let index=chooseLine(key,s.stage);
 if(index==null&&s.demo)index=takes[key][takes[key].length===6&&!/^(one|all)\d$/.test(key)?(s.stage-1)*2:0];
 if(index==null)return;
 if(s.phase==='result')memory.next=s.num+2+Math.floor(Math.random()*2);
 mood=key;caption=subtitle(index);
 say(index,s.stage,delay)
}
function showComic(){
 if(!S.tv||mode==='off'||S.phase==='lobby')return '';
 return '<div class="presenter'+(S.phase==='spin'?' wheelWait':'')+'">'+portrait()+
 '<div>'+(caption?esc(caption):'<b>'+(S.demo?'Репетиция':'Оливье на миллион')+'</b>')+'</div></div>'
}
function animateComic(){
 if(artFrame)return;
 let last=0;
 const frame=t=>{
  const c=$('#comic')||$('#art');
  if(!c){artFrame=0;return}
  artFrame=requestAnimationFrame(frame);
  if(t-last<33)return;
  last=t;
  const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const level=opening?.sample?opening.i+1:S.phase==='lobby'?1:S.phase==='end'||S.kind==='final'||S.phase==='veto'?3:S.stage;
  const wait=S.phase==='spin'&&speech&&Date.now()<speech.start;
  drawComic(c,still?0:t/1000,level,still||wait?0:mouth(),wait?'':mood,c.id==='art')
 };
 artFrame=requestAnimationFrame(frame)
}
function drawComic(c,t,level,talk,mood,poster){
 const x=c.getContext('2d');
 x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,420,400);
 const wobble=level-1,party=/^(win|bonus|end|draw|all|run|lead)/.test(mood);
 const oops=/^(lose|loss|none)/.test(mood),bandit=mood==='steal',cat=mood==='cat';
 const beat=Math.sin(t*(party?6:3.5)),wave=Math.sin(1.9*t+.28*Math.sin(3*t));
 const sway=(.017+.043*wobble)*wave+.011*Math.sin(5.3*t)+wobble*.026;
 const bob=party?Math.abs(beat)*17:3+3*beat+talk*3;
 function shape(col,points){x.fillStyle=col;x.beginPath();for(let [a,b] of points)x.lineTo(a,b);x.closePath();x.fill()}
 function disc(col,a,b,w,h=w){x.fillStyle=col;x.beginPath();x.ellipse(a,b,w,h,0,0,Math.PI*2);x.fill()}
 function star(a,b,r){shape('#ffdf78',Array.from({length:8},(_,i)=>[a+Math.cos(i*Math.PI/4)*r*(i%2?.28:1),b+Math.sin(i*Math.PI/4)*r*(i%2?.28:1)]))}
 const cream='#fff4d8',ink='#092d33',mint='#84e1af',gold='#ffd158';

 function stroke(col,w,points){
  x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();
  for(let [a,b] of points)x.lineTo(a,b);x.stroke()
 }
 if(poster||party||mood==='hello')for(let i=0;i<18;i++)star((i*97+4)%420,(i*133+30+(party?t*72:0))%360,(5+i%5*3)*(.87+Math.sin(i+t*4)*.13));
 disc(poster?'#aa3625':'#081e274f',210,371,145-bob,15);
 x.save();x.translate(210,366-bob);x.rotate(sway);x.scale(poster?.98:.89,poster?.98:.89);x.translate(-210,-366);
 disc(ink,208,355,85,18);disc(mint,208,348,82,16);
 x.save();x.translate(293,174);x.rotate(.43+wave*.12);disc(ink,0,-59,13,105);disc(cream,-3,-60,7,98);x.restore();
 disc(ink,209,211,172,137);disc(mint,209,210,164,129);disc('#40b893',209,224,158,104);
 disc(ink,209,200,176,69);disc(cream,209,198,168,61);disc('#ffdd99',205,181,146,61);
 for(let i=0;i<110;i++){
  let a=i*2.4,r=Math.sqrt(i/111),u=205+Math.cos(a)*139*r,v=179+Math.sin(a)*58*r;
  x.save();x.translate(u,v);x.rotate(a);let color=['#f18a35','#6ca845',cream,'#f8bc75','#ee907c','#218562'][i%6];
  if(i%3==1)disc(color,0,0,10);else{x.fillStyle=color;x.fillRect(-10,-10,21,21)}x.restore()
 }

 x.save();x.translate(195,127);x.rotate(-.05-wobble*.25+.045*Math.sin(t*4+.4));x.translate(-195,-127);
 shape(ink,[[147,137],[195,9],[264,133]]);shape(cream,[[157,132],[195,22],[254,132]]);
 shape('#ef5343',[[167,101],[177,71],[234,93],[251,125]]);disc(gold,195,20,19);disc(cream,191,14,9);

 x.restore();
 if(cat){
  for(const a of [104,310]){
   shape(ink,[[a-48,190],[a-11,105],[a+41,181]]);
   shape('#fa9783',[[a-32,173],[a-10,128],[a+22,173]])
  }
  for(const dir of [-1,1])for(let i=0;i<3;i++)stroke(ink,5,[[205+dir*91,271+i*9],[205+dir*180,248+i*27]])
 }
 if(bandit){
  disc(ink,209,209,170,63);
  shape(ink,[[346,205],[410,161],[395,211],[410,242],[340,221]]);
 }
 const blush=['','#ffae85','#ff866a','#f95a53'][level];
 for(let a of [118,294])disc(blush,a,280,17+wobble*5,8+wobble*3);
 // The shades slip downwards as the evening progresses.
 const blink=t&&(t%4.7<.125),lift=oops||bandit?1:Math.max(0,Math.sin(t*1.1)-.68)*3.1;
 const slip=Math.min(1,lift+wobble*.35);
 if(slip>.16)for(let a of [142,264]){
  const h=blink?2:23-wobble*3;
  disc(ink,a,204,36,h+5);disc(cream,a,204,32,h);
  if(!blink)disc(ink,a+8*wave,205,10,h*.62);
  if(slip>.35)stroke(ink,8,[[a-20,174+(a<200?5:0)],[a+18,172+(a<200?0:10)]])
 }
 x.save();x.translate(204,222+slip*28);x.rotate(slip*.095+wave*wobble*.034);x.translate(-204,-222);
 disc(ink,203,220,82,9);
 for(let a of [142,264]){
  disc(ink,a,222,58,43-slip*11);disc(cream,a-20+wave*3,210,10,7);disc(cream,a-3+wave*3,203,5);
  if(party)star(a+17,223,19+beat*4)
 }
 x.restore();
 const jaw=oops?13:7;
 disc(ink,205,289,party?39:oops?17:29+talk*5,jaw+15*talk);
 if(!oops||talk>.4)disc('#f46854',208,292+9*talk,13+talk*5,3+talk*6);
 if(party||talk>.55)disc(cream,204,287-9*talk,17,3);
 if(!poster){
  // Hand mic and raised glass, each rotating at its own pivot.
  stroke(ink,21,[[110,293],[71,311],[75,334]]);
  stroke(mint,11,[[110,293],[71,311],[75,334]]);
  x.save();x.translate(75,334);x.rotate(.45+.12*beat+.36*talk);
  stroke(ink,23,[[0,14],[0,-54]]);stroke('#21575a',11,[[0,12],[0,-49]]);
  disc(ink,0,-66,30);disc('#516e6e',0,-66,23);
  for(let j=-1;j<2;j++)stroke(ink,4,[[-18,-65+j*9],[18,-65+j*9]]);
  disc(mint,-4,4,19,15);x.restore();
  if(wobble||party){
   const grip=306-22*wobble-12*wave-(party?25:0);
   stroke(ink,21,[[320,292],[335,309],[342,grip+36]]);
   stroke(mint,11,[[320,292],[335,309],[342,grip+36]]);
   x.save();x.translate(350,grip);x.rotate(.19*wave-sway);
   stroke(cream,6,[[0,18],[0,59]]);stroke(cream,7,[[-17,59],[17,59]]);
   shape(cream,[[-26,-47],[26,-47],[20,5],[11,20],[-11,20],[-20,5]]);
   shape('#ffb337',[[-19,-26],[19,-26],[14,2],[8,14],[-8,14],[-14,2]]);
   for(let j=0;j<5;j++)disc(cream,Math.sin(j*12)*10,7-(t*32+j*13)%70,3);
   disc(mint,-9,36,16,12);x.restore()
  }
 }
 x.restore()
}
