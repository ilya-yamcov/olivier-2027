using System;
using System.IO;
using System.Runtime.Serialization.Json;
using System.Net;
using System.Net.Sockets;
using System.Net.NetworkInformation;
using System.Text;
using System.Linq;
using System.Collections.Generic;
using System.Reflection;
using System.Web.Script.Serialization;
using System.Threading;
using System.Diagnostics;
using System.Text.RegularExpressions;

public class Card {
 public string kind,q,answer,title,mod,boardTitle;
 public string[] opts;
 public int value,pic;
}
public class Player {
 public string name,token;
 public int team;
}
public class Game {
 public List<Player> players=new List<Player>();
 public string[] teams={"Мандарины","Хлопушки","Снежки"};
 public int[] score={500,500,500}, delta=new int[3], stake=new int[3], counts=new int[4];
 public List<Card> board=new List<Card>(), deck=new List<Card>();
 public List<int> used=new List<int>(),ready=new List<int>();
 public Card card;
 public List<Card> finals=new List<Card>();
 public string removed="";
 public bool extras,actingOn;
 public int opener,target=-1,transfer;
 public int stage;
 public int turn,index,actor,rev,spin=-1;
 public string phase="lobby", source="", solution="";
 public bool demo,paused,speed;
 public int leader=-1,attempt;
 public List<int> buzz=new List<int>();
 public long cutoff;
 public long end,remaining;
 public Dictionary<int,string> answers=new Dictionary<int,string>();
 public Dictionary<int,string> votes=new Dictionary<int,string>();
}
class Show {
 static Game g=new Game();
 static Random rand=new Random();
 static object gate=new object();
 static JavaScriptSerializer json=new JavaScriptSerializer();
 static string dir=AppDomain.CurrentDomain.BaseDirectory;
 static string save=Path.Combine(dir,"party-v2.json");
 static string host=Guid.NewGuid().ToString("N");
 static string[] addresses;
 static int port=2027;
 static long Now {get{return DateTime.UtcNow.Ticks/10000;}}
 static bool Test;
 static string Read(string path){
  using(var r=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream(path)))return r.ReadToEnd();
 }
 static void Check(bool ok,string error="Действие уже недоступно"){if(!ok)throw new InvalidOperationException(error);}
 static T[] Mix<T>(IEnumerable<T> src){return src.OrderBy(v=>rand.Next()).ToArray();}
 static string Clean(string s){return Regex.Replace(s.ToLowerInvariant().Replace('ё','е'),@"[^а-яa-z0-9]","");}
 static void Persist(){
  g.rev++;
  if(g.demo)return;
  using(var stream=File.Create(save+".tmp"))new DataContractJsonSerializer(typeof(Game)).WriteObject(stream,g);
  if(File.Exists(save))File.Replace(save+".tmp",save,save+".bak");else File.Move(save+".tmp",save);
 }
 static void Phase(string name,int seconds=0){
  g.phase=name;g.end=seconds==0?0:Now+seconds*1000;g.ready.Clear();
 }
 static readonly string[] illustrations=Read("visuals").Trim().Split('\n');
 static int Offset {get{return 65*g.stage;}}
 static int Count {get{return g.used.Count-Offset;}}
 static bool Free(int i){
  return i>=Offset&&i<Offset+65&&!g.used.Contains(i);
 }
 static void BalanceProfessions(){
  // Keep the five difficulty columns. The three price bundles each cost
  // five units: 1+4, 2+3, or 5. Rotate each bundle through all professions.
  var topics=Mix(new[]{"it","med","vet"});
  var rows=topics.Select(k=>g.board.Where(c=>c.title==k).ToArray()).ToArray();
  Check(rows.All(row=>row.Length==5));
  int[] bundle={0,1,1,0,2};
  int direction=rand.Next(2)==0?1:2;
  string[] names={"Сборная смена","Рабочий момент","Кто тут профи?"};
  for(int round=0;round<3;round++){
   for(int col=0;col<5;col++){
    int slot=round*65+60+col;
    var card=rows[(bundle[col]+round*direction)%3][col];
    card.value=100*(round+1)*(col+1);
    card.boardTitle=names[round];
    g.board[slot]=card;
   }
  }
 }
 static void Build(string extras,string actingOn){
  g.extras=extras=="on";g.actingOn=actingOn=="on";
  var pool=Read(g.demo?"demo":"party").Split('\n').Where(x=>x.Trim()!="").Select(line=>{
   var a=line.Trim().Split('|');var meta=a[0].Split(':');
   return new Card{kind=meta[0],value=meta.Length>1?int.Parse(meta[1]):0,pic=meta.Length>2?int.Parse(meta[2]):0,q=a[1],answer=a[2],opts=a.Length>3?Mix(a.Skip(2)):new string[0]};
  }).ToList();
  foreach(var c in pool){
   if(c.kind=="veto"){c.kind="final";c.title=c.q.Split('^')[0];c.q=c.q.Split('^')[1];g.finals.Add(c);}
   else if(c.value!=0){
    c.title=c.kind;c.kind=c.opts.Length==0?"join":g.board.Count/5%13==7?"blitz":"quiz";
    c.value*=1+g.board.Count/65;
    g.board.Add(c);
   }
  }
  Check(g.board.Count==195&&g.finals.Count>1);
  if(!g.demo)BalanceProfessions();
  for(int round=0;round<3;round++){
   var cells=Mix(g.board.Skip(65*round).Take(65).Where(c=>c.kind=="quiz"&&c.boardTitle==null));
   string[] mods={"bonus","loss","cat","family","steal","wheel"};
   for(int i=0;i<12;i++)cells[i].mod=mods[i%6];
  }
  foreach(string k in new[]{"poll","number","act"}){
   if(k=="act"?!g.actingOn:!g.extras)continue;
   int n=g.demo?1:k=="act"?6:5;
   foreach(var c in Mix(pool.Where(x=>x.kind==k)).Take(n)){c.value=300;g.deck.Add(c);}
  }
 }
 static int Limit(string k){
  switch(k){case "join":return 55;case "blitz":return 10;case "act":return 60;case "final":return 45;default:return 30;}
 }
 static void Begin(Card c,string src){
  g.source=src;g.card=c;g.buzz.Clear();g.attempt=0;g.leader=-1;g.cutoff=0;g.answers.Clear();g.votes.Clear();g.spin=-1;g.solution="";
  g.counts=new int[4];g.delta=new int[3];g.stake=new int[3];
  g.target=-1;g.transfer=0;
  if(c.mod=="wheel")Phase("wager",25);
  else if(c.mod!=null)Phase("modifier",NeedsTarget?18:6);
  else if(c.kind=="blitz"&&g.speed)Phase("warm",3);
  else if(c.kind=="act"){g.actor=g.deck.Take(g.index).Count(x=>x.kind=="act");Phase("intro",30);}
  else if(c.kind=="final")Phase("stake",30);
  else Phase("play",Limit(c.kind));
 }
 static void Next(){
  if(Count==65 && g.stage<2){g.stage++;}
  if(Count<65){g.card=null;g.source="";Phase("board",45);return;}
  if(g.source=="deck")g.index++;
  if(g.index<g.deck.Count){Begin(g.deck[g.index],"deck");return;}
  if(g.source=="final"){g.card=null;Phase("end");return;}
  g.turn=Mix(Enumerable.Range(0,3).Where(i=>g.score[i]==g.score.Min())).First();
  g.card=null;g.source="veto";Phase("veto",25);DemoBans();
 }
 static void RemoveTopic(int i){
  Check(i>=0&&i<g.finals.Count);
  g.removed=g.finals[i].title;g.finals.RemoveAt(i);g.turn=(g.turn+1)%3;
  if(g.finals.Count==1)Begin(g.finals[0],"final");
  else Phase("veto",25);
 }
 static void DemoBans(){
  while(g.demo&&g.phase=="veto"&&g.turn!=0)RemoveTopic(rand.Next(g.finals.Count));
 }
 static void Pick(int id){
  Check(Free(id));g.opener=g.demo?0:g.turn;g.used.Add(id);g.turn=(g.turn+1)%3;Begin(g.board[id],"board");
 }
 static Player Actor(){return g.players.OrderBy(p=>p.team).ElementAt((g.actor%3)*2+g.actor/3);}
 static int Number(string s,int min,int max){int n;Check(int.TryParse(s,out n)&&n>=min&&n<=max,"Проверь число");return n;}
 static bool Correct(string a){return g.card.answer.Split('~').Any(x=>Clean(x)==Clean(a));}
 static string At(Dictionary<int,string> d,int t){return d.ContainsKey(t)?d[t]:"";}
 static readonly string[] Colors={"Красное","Чёрное","Зеро"};
 static int Cap {get{return Math.Min(500*(g.stage+1),g.score[g.opener]);}}
 static void Roll(string choice,int bet){
  Check(Colors.Contains(choice)&&bet>0&&bet<=Cap,"Проверь ставку");
  g.spin=rand.Next(37);int color=g.spin==0?2:g.spin%2==1?0:1;
  g.solution=Colors[color]+" · "+g.spin;
  g.transfer=choice==Colors[color]?bet*(color==2?10:1):-bet;
  g.score[g.opener]+=g.transfer;g.stake[g.opener]=bet;
  g.answers[g.opener]=choice;Phase("spin",7);
 }
 static void AfterWheel(){
  g.answers.Clear();g.solution="";g.spin=-1;Phase("play",Limit(g.card.kind));
 }
 static bool NeedsTarget {get{return g.card.mod=="cat"||g.card.mod=="steal";}}
 static void Target(int t){
  Check(t!=g.opener);g.target=t;Phase("play",Limit(g.card.kind));
 }
 static int Active {get{return g.phase=="play"?(g.card.kind=="poll"||g.card.mod=="family"?6:g.card.mod=="cat"?1:3):3;}}
 static void Settle(){
  var c=g.card;var k=c.kind;
  if(g.phase=="stake"){g.answers.Clear();Phase("play",45);return;}
  if(g.phase=="intro"){Phase("play",60);return;}
  if(g.phase=="play"&&k=="poll"){
   foreach(var a in g.answers.Values)g.counts[Array.IndexOf(c.opts,a)]++;
   g.answers.Clear();Phase("predict",20);return;
  }
  if(g.phase=="play"&&(k=="act"||k=="join")){
   g.solution=c.answer.Split('~')[0];Phase("judge",25);return;
  }
  if(k=="poll"){
   g.solution=g.counts.Sum()==0?"Голосов нет":string.Join(" / ",c.opts.Where((x,i)=>g.counts[i]==g.counts.Max()));
  }else g.solution=c.answer.Split('~')[0];
  for(int t=0;t<3;t++){
   string a=At(g.answers,t);int d=0;
   if(c.mod=="family"){
    var pair=Enumerable.Range(0,6).Where(i=>g.players[i].team==t).Select(i=>At(g.answers,i)).ToArray();
    if(pair.All(Correct))d=2*c.value;
   }else if(k=="act"){
    if(t==Actor().team&&g.votes.Values.Count(v=>v=="1")>=2)d=300;
   }else if(a!=""){
    if(k=="number"){
     long dist=Math.Abs(long.Parse(a)-long.Parse(c.answer));
     if(g.answers.Values.All(x=>Math.Abs(long.Parse(x)-long.Parse(c.answer))>=dist))d=300;
    }else if(k=="poll"){if(g.counts.Sum()>0&&g.counts[Array.IndexOf(c.opts,a)]==g.counts.Max())d=300;}
    else if(k=="join"){
     if(Correct(a)||g.votes.Where(x=>x.Key!=t).Count(x=>x.Value[t]=='1')==2)d=c.value;
    }else if(k=="final")d=Correct(a)?g.stake[t]:-g.stake[t];
    else if(Correct(a))d=c.value;
   }else if(k=="final")d=-g.stake[t];
   g.delta[t]=d;
  }
  if(c.mod=="family"){
   var combined=new Dictionary<int,string>();
   for(int t=0;t<3;t++)combined[t]=string.Join(" / ",Enumerable.Range(0,6).Where(i=>g.players[i].team==t).Select(i=>g.answers.ContainsKey(i)?g.answers[i]:"Пропуск"));
   g.answers=combined;
  }
  if(c.mod=="steal"&&g.delta[g.opener]>0){
   g.transfer=Math.Min(c.value,g.score[g.target]);
   g.delta[g.target]-=g.transfer;g.delta[g.opener]+=g.transfer;
  }
  if(c.mod=="bonus")g.delta[g.opener]+=1000;
  if(c.mod=="loss")g.delta[g.opener]-=Math.Min(1000,g.score[g.opener]);
  for(int t=0;t<3;t++)g.score[t]+=g.delta[t];
  Phase("result",18);
 }
 static void Answer(int id,string a){
  int team=g.players[id].team;
  var c=g.card;string k=c.kind;
  if(g.phase=="solo"){
   Check(g.leader==team&&c.opts.Contains(a));g.answers[team]=a;
   if(Correct(a)||g.answers.Count==3||g.demo)Settle();else Reopen();return;
  }
  if(g.phase=="judge"){
   Check(!g.votes.ContainsKey(team));
   Check(k=="act"?Regex.IsMatch(a,"^[01]$"):Regex.IsMatch(a,"^[01]{3}$"));
   g.votes[team]=a;if(g.votes.Count==3)Settle();return;
  }
  Check(g.phase=="play"||g.phase=="predict"||g.phase=="stake");
  if(Active==1)Check(team==g.target);
  int key=Active==6?id:team;Check(!g.answers.ContainsKey(key),"Ответ уже принят");
  if(g.phase=="stake"){g.stake[team]=Number(a,0,g.score[team]);}
  else{
   Check(k!="act"&&a.Length>0&&a.Length<=240);
   if(k=="number")a=Number(a,0,1000000000).ToString();
   else if(k=="join")Check(a.Length<=48&&Clean(a).Length>0,"Введи слово");
   else Check(c.opts.Contains(a));
  }
  g.answers[key]=a;if(g.answers.Count==Active)Settle();
 }
 static void Bots(){
  if(!g.demo||g.paused||g.card==null)return;
  for(int i=1;i<6;i++){
   int t=g.players[i].team;string k=g.card.kind;
   if(g.phase=="judge"){if(t!=0&&!g.votes.ContainsKey(t))Answer(i,k=="act"?"1":string.Concat(Enumerable.Range(0,3).Select(j=>Correct(At(g.answers,j))?"1":"0")));}
   else if(g.phase=="stake"||g.phase=="play"||g.phase=="predict"){
    if(Active==1&&g.target!=t)continue;
    if((t==0&&Active!=6)||g.answers.ContainsKey(Active==6?i:t)||k=="act")continue;
    string a=g.phase=="stake"?Math.Min(50,g.score[t]).ToString():k=="number"?rand.Next(20,100).ToString():k=="join"?g.card.answer.Split('~')[0]:g.card.opts[rand.Next(g.card.opts.Length)];
    Answer(i,a);
   }
  }
 }
 static void Reopen(){
  g.leader=-1;g.attempt++;g.buzz.Clear();g.cutoff=0;Phase("buzz",12);
 }
 static void Press(int id){
  int team=g.players[id].team;
  Check(g.phase=="buzz"&&!g.buzz.Contains(team)&&!g.answers.ContainsKey(team),"Кнопка уже закрыта");
  if(g.buzz.Count==0){g.cutoff=Now+200;g.end=Math.Max(g.end,g.cutoff);}
  g.buzz.Add(team);
 }
 static void Advance(){
  if(g.phase=="wager"||g.phase=="spin"){AfterWheel();return;}
  if(g.phase=="modifier"){
   if(NeedsTarget)Target((g.opener+1+rand.Next(2))%3);
   else Phase("play",Limit(g.card.kind));
   return;
  }
  if(g.phase=="warm"){Reopen();return;}
  if(g.phase=="solo"){
   g.answers[g.leader]="";if(g.answers.Count<3&&!g.demo){Reopen();return;}
  }
  if(g.phase=="buzz"&&g.buzz.Count>0){
   g.leader=Mix(g.buzz).First();g.cutoff=0;Phase("solo",10);return;
  }
  if(g.phase=="board")Pick(Mix(Enumerable.Range(Offset,65).Where(Free)).First());
  else if(g.phase=="veto"){RemoveTopic(rand.Next(g.finals.Count));DemoBans();}
  else if(g.phase=="result")Next();
  else if(g.phase!="end"&&g.phase!="lobby")Settle();
 }
 static void Tick(){
  lock(gate){
   if(!g.paused&&g.end>0&&(Now>=g.end||(g.phase=="buzz"&&g.cutoff>0&&Now>=g.cutoff))){Advance();Bots();Persist();}
  }
 }

 static object Api(Dictionary<string,string> r,bool local){
  lock(gate){
   Tick();
   Func<string,string> get=x=>r.ContainsKey(x)?r[x]??"":"";
   bool tv=local&&get("token")==host;
   int id=tv&&g.demo?0:g.players.FindIndex(x=>x.token==get("token")&&x.token!="");
   string op=get("op"),v=get("v").Trim();
   if(op=="join"){
    Check(!g.demo&&g.phase=="lobby"&&id<0);
    int t=Number(get("team"),0,2);
    Check(g.players.Count(x=>x.team==t)<2,"В этой команде уже двое");
    Check(v.Length>0&&v.Length<=18&&!g.players.Any(x=>Clean(x.name)==Clean(v)),"Выбери другое имя");
    var p=new Player{name=v,team=t,token=Guid.NewGuid().ToString("N")};
    if(g.players.All(x=>x.team!=t)&&get("label").Trim().Length>0)g.teams[t]=get("label").Trim().Substring(0,Math.Min(22,get("label").Trim().Length));
    g.players.Add(p);Persist();return new{token=p.token};
   }
   if(op=="recover"){
    Check(!g.demo&&g.phase!="lobby"&&id<0);
    int slot=Number(v,0,5);
    Check(get("pin")==Pin(slot),"Неверный код восстановления");
    var p=g.players[slot];p.token=Guid.NewGuid().ToString("N");Persist();return new{token=p.token};
   }
   if(op!="state"){
    Check(tv||id>=0,"Подключись ещё раз");
    if(op=="reset"&&tv){if(!g.demo&&File.Exists(save))File.Copy(save,save+".previous",true);g=new Game();id=-1;}
    else if(op=="demo"&&tv&&g.phase=="lobby"){
     Check(g.players.Count==0,"Демо доступно до подключения игроков");
     g=new Game{demo=true};
     for(int i=0;i<6;i++)g.players.Add(new Player{team=i/2,name=new[]{"Вы","Макс","Лена","Игорь","Маша","Саша"}[i],token=""});
     id=0;g.speed=get("speed")!="off";Build(get("extras"),get("actingOn"));Next();
    }else if(op=="remove"&&tv&&g.phase=="lobby"){g.players.RemoveAt(Number(v,0,g.players.Count-1));id=-1;}
    else if(op=="start"&&tv&&g.phase=="lobby"){
     Check(g.players.Count==6,"Нужны три пары");g.speed=get("speed")!="off";Build(get("extras"),get("actingOn"));Next();
    }else if(op=="pause"&&tv&&g.phase!="lobby"&&g.phase!="end"){
     if(!g.paused)g.remaining=Math.Max(1,g.end-Now);else g.end=Now+g.remaining;
     g.paused=!g.paused;
    }else{
     Check(!g.paused&&get("round")==Round(),"Экран сменился, попробуй ещё раз");
     if(op=="next"&&tv)Advance();
     else if(op=="preview"&&tv&&g.demo&&g.phase=="board"){
      if(v=="final"){g.used=Enumerable.Range(0,195).ToList();g.stage=2;g.index=g.deck.Count;Next();}
      else if(v=="stage"&&g.stage<2){g.stage++;g.used=Enumerable.Range(0,Offset).ToList();g.turn=g.stage;Phase("board",45);}
      else{var picks=Enumerable.Range(Offset,65).Where(i=>Free(i)&&g.board[i].mod==v).ToArray();Check(picks.Length>0,"В раунде больше нет такого сюрприза");Pick(picks[0]);}
     }
     else if(op=="pick"&&g.phase=="board"&&(g.demo||(id>=0&&g.players[id].team==g.turn)))Pick(Number(v,0,g.board.Count-1));
     else if(op=="roll"&&g.phase=="wager"&&id>=0&&g.players[id].team==g.opener){
      if(v=="skip")AfterWheel();else Roll(v,Number(get("bet"),1,Cap));
     }
     else if(op=="target"&&g.phase=="modifier"&&NeedsTarget&&id>=0&&g.players[id].team==g.opener)Target(Number(v,0,2));
     else if(op=="ban"&&g.phase=="veto"&&id>=0&&g.players[id].team==g.turn){RemoveTopic(Number(v,0,g.finals.Count-1));DemoBans();}
     else if(op=="buzz"&&id>=0)Press(id);
     else if(op=="answer"&&id>=0)Answer(id,v);
     else if(op=="done"&&g.phase=="play"&&g.card.kind=="act"&&(g.demo||(id>=0&&g.players[id]==Actor())))Settle();
     else if(op=="ready"&&g.phase=="result"&&id>=0){
      int t=g.players[id].team;if(!g.ready.Contains(t))g.ready.Add(t);if(g.ready.Count>=2||g.demo)Next();
     }else Check(false);
    }
    Bots();Persist();
   }
   
   bool member=id>=0;
   int team=member?g.players[id].team:-1;
   string phase=g.phase;
   var c=g.card;
   bool result=phase=="result",judge=phase=="judge",actor=c!=null&&c.kind=="act";
   bool secret=actor&&phase=="play"&&member&&(g.demo||g.players[id]==Actor());
   bool visible=c!=null&&phase!="wager"&&phase!="spin"&&phase!="modifier"&&phase!="warm"&&phase!="stake"&&(!actor||result||judge||secret);
   return new{tv,id,team,g.demo,g.speed,g.leader,buzzed=g.buzz.Contains(team),tied=g.buzz.Count>1,
    picture=visible&&c.pic>0,stage=g.stage+1,g.extras,g.actingOn,mod=c==null?null:c.mod,g.opener,g.target,g.transfer,offset=Offset,progress=Count,
    title=c==null?"":c.title,veto=phase=="veto"?g.finals.Select(x=>x.title).ToArray():null,g.removed,g.rev,phase,g.paused,g.teams,g.score,g.turn,g.used,g.delta,g.ready,round=Round(),
    ms=g.paused?g.remaining:Math.Max(0,g.end-Now),urls=tv?addresses:null,
    users=g.players.Select((p,i)=>new{p.name,p.team,pin=tv&&g.paused?Pin(i):""}).ToArray(),
    board=phase=="board"?g.board.Skip(Offset).Take(65).Select(x=>new{x.kind,title=x.boardTitle??x.title,x.value}).ToArray():null,
    kind=c==null?"":c.kind,q=visible&&(phase!="buzz"||tv)?c.q:"",opts=visible&&phase!="buzz"&&(phase!="solo"||team==g.leader)?c.opts:null,price=c==null?0:c.value,
    who=actor?Actor().name:"",acting=actor?Actor().team:-1,secret,
    cap=phase=="wager"?Cap:0,spin=phase=="spin"?g.spin:-1,choice=phase=="spin"?At(g.answers,g.opener):"",solution=result||judge||phase=="spin"?g.solution:"",
    revealed=(result||judge)?Enumerable.Range(0,3).Select(t=>At(g.answers,t)).ToArray():null,
    counts=result?g.counts:null,stakes=result?g.stake:null,mine=member?g.stake[team]:0,
    submitted=judge?g.votes.Keys.ToArray():g.answers.Keys.ToArray(),
    sent=member&&(judge?g.votes.ContainsKey(team):g.answers.ContainsKey(Active==6?id:team)),
    total=196+g.deck.Count,num=g.used.Count+Math.Min(g.deck.Count,g.index+(g.source=="deck"?1:0))+(g.source=="final"?1:0)
   };
  }
 }
 static string Pin(int id){return (1000+Convert.ToUInt32(g.players[id].token.PadRight(8,'0').Substring(0,8),16)%9000).ToString();}
 static string Round(){return g.phase+"-"+g.used.Count+"-"+g.index+"-"+g.source+"-"+g.attempt+"-"+g.finals.Count;}
 static void Send(Stream s,string type,byte[] data,int code=200){
  var h=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+(code==200?" OK":" Error")+"\r\nContent-Type: "+type+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: "+data.Length+"\r\n\r\n");
  s.Write(h,0,h.Length);s.Write(data,0,data.Length);
 }
 static void Client(object obj){
  using(var client=(TcpClient)obj)try{
   client.ReceiveTimeout=4500;client.SendTimeout=8000;
   var s=client.GetStream();var b=new List<byte>();int ch;
   while((ch=s.ReadByte())!=-1&&b.Count<8192){b.Add((byte)ch);int n=b.Count;if(n>=4&&ch==10&&b[n-2]==13&&b[n-3]==10&&b[n-4]==13)break;}
   var lines=Encoding.ASCII.GetString(b.ToArray()).Split(new[]{"\r\n"},StringSplitOptions.None);
   var req=lines[0].Split(' ');string path=req[1].Split('?')[0];
   Func<string,string> h=k=>(lines.FirstOrDefault(x=>x.StartsWith(k+":",StringComparison.OrdinalIgnoreCase))??"").SubstringSafe(k.Length+1).Trim();
   bool local=IPAddress.IsLoopback(((IPEndPoint)client.Client.RemoteEndPoint).Address);
   if(path=="/api"&&req[0]=="POST"){
    if(!h("Content-Type").StartsWith("application/json")||(h("Origin")!=""&&h("Origin")!="http://"+h("Host")))return;
    int len=Number(h("Content-Length"),2,4096);var body=new byte[len];
    for(int pos=0;pos<len;){int read=s.Read(body,pos,len-pos);if(read<1)return;pos+=read;}
    string data;
    lock(gate){
     try{data=json.Serialize(Api(json.Deserialize<Dictionary<string,string>>(Encoding.UTF8.GetString(body)),local));}
     catch(InvalidOperationException ex){data=json.Serialize(new{error=ex.Message});}
     catch(Exception ex){Console.WriteLine(ex.GetType().Name);data="{\"error\":\"Ошибка сервера. Проверьте запись в папку игры\"}";}
    }
    Send(s,"application/json",Encoding.UTF8.GetBytes(data));
   }else if(path=="/"||path=="/host.js"||path=="/app.js"||path=="/style.css"||path=="/qr.js"){
    string type=path=="/"?"text/html":path.EndsWith("js")?"text/javascript":"text/css";
    Send(s,type+"; charset=utf-8",Encoding.UTF8.GetBytes(Read(path=="/"?"index.html":path.Substring(1))));
    }else if(local&&(path.StartsWith("/voice/")||path.StartsWith("/stage-voice/"))){
    int index;
    if(int.TryParse(path.Substring(path.IndexOf('/',1)+1),out index)&&index>=0){
     using(var reader=new BinaryReader(Assembly.GetExecutingAssembly().GetManifestResourceStream(path.StartsWith("/voice/")?"voice":"stage-voice"))){
      if(index<reader.ReadInt32()){
       reader.BaseStream.Position=4L+index*4L;
       int start=reader.ReadInt32(),end=reader.ReadInt32();
       reader.BaseStream.Position=start;
       Send(s,"application/octet-stream",reader.ReadBytes(end-start));return;
      }
     }
    }
    Send(s,"text/plain",new byte[0],404);
   }else if(path=="/picture"){
    int pic;lock(gate){pic=g.card==null||g.phase=="wager"||g.phase=="spin"||g.phase=="modifier"||g.phase=="stake"||g.phase=="warm"?0:g.card.pic;}
    if(pic>0)Send(s,"image/jpeg",Convert.FromBase64String(illustrations[pic-1]));else Send(s,"text/plain",new byte[0],404);
   }else Send(s,"text/plain",new byte[0],404);
  }catch{}
 }
 // Rank address candidates individually. A virtual adapter may also advertise a gateway.
 static int NetworkRank(IPAddress address, NetworkInterfaceType type, bool gateway, string label){
  var b=address.GetAddressBytes();
  bool lan=b[0]==10 || (b[0]==172 && b[1]>=16 && b[1]<=31) || (b[0]==192 && b[1]==168);
  bool wifi=type==NetworkInterfaceType.Wireless80211;
  bool physical=wifi || type==NetworkInterfaceType.Ethernet || type==NetworkInterfaceType.GigabitEthernet;
  bool tunnel=type==NetworkInterfaceType.Tunnel || type==NetworkInterfaceType.Ppp ||
    Regex.IsMatch(label,@"Hamachi|vEthernet|Hyper-V|VirtualBox|VMware|Tailscale|WireGuard|ZeroTier|OpenVPN|TAP-Windows|Wintun|VPN",RegexOptions.IgnoreCase);
  if(b[0]==169 && b[1]==254)return 100;
  return (tunnel?40:0)+(lan?0:20)+(gateway?0:8)+(physical?0:4)+(wifi?0:1);
 }
 static string[] PhoneUrls(int port){
  return NetworkInterface.GetAllNetworkInterfaces().Where(n=>n.OperationalStatus==OperationalStatus.Up)
    .SelectMany(n=>{
     var props=n.GetIPProperties();
     bool gateway=props.GatewayAddresses.Any(g=>g.Address.AddressFamily==AddressFamily.InterNetwork && !g.Address.Equals(IPAddress.Any));
     return props.UnicastAddresses.Select(u=>u.Address)
       .Where(ip=>ip.AddressFamily==AddressFamily.InterNetwork && !IPAddress.IsLoopback(ip))
       .Select(ip=>new{ip,rank=NetworkRank(ip,n.NetworkInterfaceType,gateway,n.Name+" "+n.Description)});
    }).OrderBy(x=>x.rank).Select(x=>"http://"+x.ip+":"+port+"/").Distinct().ToArray();
 }
 static void Main(string[] args){
  Console.OutputEncoding=Encoding.UTF8;
  Test=args.Contains("--test");
  if(Test){port=0;save=Path.Combine(dir,"test-state.json");}
  if(File.Exists(save)){
   try{using(var stream=File.OpenRead(save))g=(Game)new DataContractJsonSerializer(typeof(Game)).ReadObject(stream);}
   catch{Console.WriteLine("Не читается party-v2.json. Проверьте резервную копию party.json.bak");return;}
   if(g.end>0&&!g.paused){g.remaining=Math.Max(15000,g.end-Now);g.paused=true;}
  }
  var server=new TcpListener(Test?IPAddress.Loopback:IPAddress.Any,port);
  try{server.Start();}catch{Console.WriteLine("Порт занят. Закройте предыдущую копию игры.");return;}
  port=((IPEndPoint)server.LocalEndpoint).Port;
  addresses=PhoneUrls(port);
  if(addresses.Length==0)addresses=new[]{"http://127.0.0.1:"+port+"/"};
  string url="http://127.0.0.1:"+port+"/#"+host;
  Console.WriteLine(url);Console.WriteLine("Оливье на миллион | Оставьте это окно открытым");
  if(!Test&&!args.Contains("--quiet"))try{Process.Start(url);}catch{}
  var timer=new Timer(x=>{try{Tick();}catch(Exception e){Console.WriteLine(e.Message);}},null,200,200);
  while(true){ThreadPool.QueueUserWorkItem(Client,server.AcceptTcpClient());GC.KeepAlive(timer);}
 }
}
static class StringTools {public static string SubstringSafe(this string s,int i){return s.Length<i?"":s.Substring(i);}}
