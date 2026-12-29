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
 public string kind,q,answer,audio;
 public string[] opts,backup;
 public int value,part,pic;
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
 static string save=Path.Combine(dir,"party.json");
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
 static readonly string[][] catalog=Read("tracks").Trim().Split('\n').Select(x=>x.Trim().Split('|')).ToArray();
 static readonly string[] illustrations=Read("visuals").Trim().Split('\n');
 static string MusicDir {get{return Path.Combine(dir,"Music");}}
 static bool Exists(string file){
  if(string.IsNullOrEmpty(file)||Path.GetFileName(file)!=file||!file.EndsWith(".mp3",StringComparison.OrdinalIgnoreCase))return false;
  var f=new FileInfo(Path.Combine(MusicDir,file));return f.Exists&&f.Length>0&&f.Length<=30000000;
 }
 static string Key(string s){
  return Clean(s).Replace("ё","е").Replace("tatu","тату").Replace("макsим","максим").Replace("maksim","максим")
   .Replace("annaasti","аннаасти").Replace("beyonc","бейонс");
 }
 static DateTime scanned=DateTime.MinValue;
 static Dictionary<int,string> found=new Dictionary<int,string>();
 static int Scan(bool refresh=false){
  if(refresh || (DateTime.UtcNow-scanned).TotalSeconds>5){
   found.Clear();
   if(Directory.Exists(MusicDir)){
    foreach(string path in Directory.EnumerateFiles(MusicDir,"*.mp3").Take(5000)){
     string file=Path.GetFileName(path);
     if(!Exists(file))continue;
     string raw=Path.GetFileNameWithoutExtension(file);int slot;
     if(int.TryParse(raw,out slot)&&slot>=1&&slot<=20&&raw==slot.ToString("00")){found[slot-1]=file;continue;}
     string name=Key(raw);
     if(name.Contains("karaoke")||name.Contains("караоке")||name.Contains("cover")||name.Contains("instrumental"))continue;
     var matches=Enumerable.Range(0,catalog.Length).Where(i=>name.Contains(Key(catalog[i][3])) && name.Contains(Key(catalog[i][2].Split(new[]{" и "},StringSplitOptions.None)[0])))
        .OrderByDescending(i=>Key(catalog[i][3]).Length);
     foreach(int i in matches){if(!found.ContainsKey(i))found[i]=file;break;}
    }
   }
   scanned=DateTime.UtcNow;
  }
  int ru=found.Keys.Count(i=>catalog[i][0]=="ru");
  return Math.Min(20,ru+Math.Min(8,found.Count-ru));
 }
 static List<Card> MusicCards(){
  Scan(true);
  var slots=Enumerable.Range(0,20).ToArray();
  var taken=new HashSet<int>();
  foreach(int i in slots.ToArray()){
   string f;if(found.TryGetValue(i,out f)&&f== (i+1).ToString("00")+".mp3")taken.Add(i);
   else slots[i]=-1;
  }
  // Fill matching language and decade first. Never substitute a foreign track for a Russian slot.
  for(int pass=0;pass<3;pass++)foreach(int i in Mix(Enumerable.Range(0,20))){
   if(slots[i]>=0)continue;
   var choices=Mix(found.Keys.Where(j=>!taken.Contains(j)&&((pass==2&&catalog[i][0]=="world")||catalog[j][0]==catalog[i][0])&&(pass!=0||catalog[j][1]==catalog[i][1])));
   if(choices.Length>0){slots[i]=choices[0];taken.Add(choices[0]);}
  }
  var cards=new List<Card>();
  for(int i=0;i<20;i++){
   bool has=slots[i]>=0;
   int j=has?slots[i]:Enumerable.Range(0,20).Where(m=>!taken.Contains(m)&&catalog[m][0]==catalog[i][0]).OrderBy(m=>m==i?0:1).First();
   taken.Add(j);
   var a=catalog[j];
   var choices=Mix(catalog.Where(z=>z[0]==a[0]&&z[3]!=a[3]).Select(z=>z[3]).Distinct()).Take(3);
   var backup=a.Length>=8?Mix(new[]{a[3],a[5],a[6],a[7]}):Mix(choices.Concat(new[]{a[3]}));
   cards.Add(new Card{kind="music",answer=a[3],audio=has?found[j]:null,part=i/10+1,
    q=a.Length>=8?a[4]:"Какой из этих треков исполняет "+a[2]+"?",opts=Mix(choices.Concat(new[]{a[3]})),backup=backup,value=200});
  }
  return cards;
 }
 static bool HasAudio(){var card=g.card;return card!=null&&Exists(card.audio);}
 static string[] Options(Card c){return c.kind=="music"&&c.backup!=null&&!HasAudio()?c.backup:c.opts;}
 static void Build(){
  var pool=Read(g.demo?"demo":"party").Split('\n').Where(x=>x.Trim()!="").Select(line=>{
   var a=line.Trim().Split('|');var meta=a[0].Split(':');
   return new Card{kind=meta[0],value=meta.Length>1?int.Parse(meta[1]):0,pic=meta.Length>2?int.Parse(meta[2]):0,q=a[1],answer=a[2],opts=a.Length>3?Mix(a.Skip(2)):new string[0]};
  }).GroupBy(c=>c.kind).ToDictionary(x=>x.Key,x=>Mix(x));
  string[] kinds={"quiz","join","retro","movie","truth","hot","box","blitz"};
  int cols=5;
  foreach(string k in kinds){
   for(int i=0;i<cols;i++){
    var c=pool[k].First(x=>x.value==(i+1)*100);g.board.Add(c);
   }
  }
  var music=g.demo?null:MusicCards();
  foreach(string k in new[]{"music","poll","number","encore","act","final"}){
   int n=k=="final"?1:k=="act"?6:g.demo?1:5;
   if(k=="encore"){if(!g.demo)g.deck.AddRange(Mix(music.Skip(10)));continue;}
   if(k=="music"&&!g.demo){g.deck.AddRange(Mix(music.Take(10)));continue;}
   foreach(var c in pool[k].Take(n)){c.value=300;g.deck.Add(c);}
  }
 }
 static int Limit(string k){
  switch(k){case "join":return 55;case "blitz":return 10;case "act":return 60;case "fortune":return 25;case "final":return 45;default:return 30;}
 }
 static void Begin(Card c,string src){
  g.source=src;g.card=c;g.buzz.Clear();g.attempt=0;g.leader=-1;g.cutoff=0;g.answers.Clear();g.votes.Clear();g.spin=-1;g.solution="";
  g.counts=new int[4];g.delta=new int[3];g.stake=new int[3];
  if(c.kind=="blitz"&&g.speed)Phase("warm",3);
  else if(c.kind=="act"){g.actor=g.deck.Take(g.index).Count(x=>x.kind=="act");Phase("intro",30);}
  else if(c.kind=="final")Phase("stake",30);
  else Phase("play",Limit(c.kind));
 }
 static int Interval {get{return g.board.Count==40?10:g.board.Count==8?4:8;}}
 static void Next(){
  if(g.source=="board" && g.used.Count%Interval==0){
   Begin(new Card{kind="fortune",q="Куда упадёт шарик?",opts=new[]{"Красное","Чёрное","Зеро"}},"event");return;
  }
  if(g.used.Count<g.board.Count){g.card=null;Phase("board",45);return;}
  if(g.source=="deck")g.index++;
  if(g.index>=g.deck.Count){g.card=null;Phase("end");return;}
  Begin(g.deck[g.index],"deck");
 }
 static void Pick(int id){
  Check(id>=0&&id<g.board.Count&&!g.used.Contains(id));
  g.used.Add(id);g.turn=(g.turn+1)%3;Begin(g.board[id],"board");
 }
 static Player Actor(){return g.players.OrderBy(p=>p.team).ElementAt((g.actor%3)*2+g.actor/3);}
 static int Number(string s,int min,int max){int n;Check(int.TryParse(s,out n)&&n>=min&&n<=max,"Проверь число");return n;}
 static bool Correct(string a){return g.card.answer.Split('~').Any(x=>Clean(x)==Clean(a));}
 static string At(Dictionary<int,string> d,int t){return d.ContainsKey(t)?d[t]:"";}
 static int Active {get{return g.phase=="play"&&g.card.kind=="poll"?6:3;}}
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
  if(k=="fortune"){
   g.spin=rand.Next(37);g.solution=c.opts[g.spin==0?2:g.spin%2==1?0:1]+" · "+g.spin;
  }else if(k=="poll"){
   g.solution=g.counts.Sum()==0?"Голосов нет":string.Join(" / ",c.opts.Where((x,i)=>g.counts[i]==g.counts.Max()));
  }else g.solution=c.answer.Split('~')[0];
  for(int t=0;t<3;t++){
   string a=At(g.answers,t);int d=0;
   if(k=="act"){
    if(t==Actor().team&&g.votes.Values.Count(v=>v=="1")>=2)d=300;
   }else if(a!=""){
    if(k=="fortune")d=g.solution.StartsWith(a)?g.stake[t]*(g.spin==0?10:1):-g.stake[t];
    else if(k=="number"){
     long dist=Math.Abs(long.Parse(a)-long.Parse(c.answer));
     if(g.answers.Values.All(x=>Math.Abs(long.Parse(x)-long.Parse(c.answer))>=dist))d=300;
    }else if(k=="poll"){if(g.counts.Sum()>0&&g.counts[Array.IndexOf(c.opts,a)]==g.counts.Max())d=300;}
    else if(k=="join"){
     if(Correct(a)||g.votes.Where(x=>x.Key!=t).Count(x=>x.Value[t]=='1')==2)d=c.value;
    }else if(k=="final")d=Correct(a)?g.stake[t]:-g.stake[t];
    else if(Correct(a))d=c.value;
   }else if(k=="final")d=-g.stake[t];
   g.delta[t]=d;g.score[t]+=d;
  }
  Phase("result",k=="fortune"?23:18);
 }
 static void Answer(int id,string a,int bet){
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
  int key=Active==6?id:team;Check(!g.answers.ContainsKey(key),"Ответ уже принят");
  if(g.phase=="stake"){g.stake[team]=Number(a,0,g.score[team]);}
  else{
   Check(k!="act"&&a.Length>0&&a.Length<=240);
   if(k=="number")a=Number(a,0,1000000000).ToString();
   else if(k=="join")Check(a.Length<=48&&Clean(a).Length>0,"Введи слово");
   else Check(Options(c).Contains(a));
   if(k=="fortune"){Check(bet>=0&&bet<=Math.Min(300,g.score[team]),"Проверь ставку");g.stake[team]=bet;}
  }
  g.answers[key]=a;if(g.answers.Count==Active)Settle();
 }
 static void Bots(){
  if(!g.demo||g.paused||g.card==null)return;
  for(int i=1;i<6;i++){
   int t=g.players[i].team;string k=g.card.kind;
   if(g.phase=="judge"){if(t!=0&&!g.votes.ContainsKey(t))Answer(i,k=="act"?"1":"111",0);}
   else if(g.phase=="stake"||g.phase=="play"||g.phase=="predict"){
    if((t==0&&Active!=6)||g.answers.ContainsKey(Active==6?i:t)||k=="act")continue;
    string a=g.phase=="stake"?"50":k=="number"?rand.Next(20,100).ToString():k=="join"?g.card.answer.Split('~')[0]:g.card.opts[rand.Next(g.card.opts.Length)];
    Answer(i,a,Math.Min(50,g.score[t]));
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
  if(g.phase=="warm"){Reopen();return;}
  if(g.phase=="solo"){
   g.answers[g.leader]="";if(g.answers.Count<3&&!g.demo){Reopen();return;}
  }
  if(g.phase=="buzz"&&g.buzz.Count>0){
   g.leader=Mix(g.buzz).First();g.cutoff=0;Phase("solo",10);return;
  }
  if(g.phase=="board")Pick(Mix(Enumerable.Range(0,g.board.Count).Except(g.used)).First());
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
     id=0;g.speed=get("speed")!="off";Build();Next();
    }else if(op=="remove"&&tv&&g.phase=="lobby"){g.players.RemoveAt(Number(v,0,g.players.Count-1));id=-1;}
    else if(op=="start"&&tv&&g.phase=="lobby"){
     Check(g.players.Count==6,"Нужны три пары");g.speed=get("speed")!="off";Build();Next();
    }else if(op=="pause"&&tv&&g.phase!="lobby"&&g.phase!="end"){
     if(!g.paused)g.remaining=Math.Max(1,g.end-Now);else g.end=Now+g.remaining;
     g.paused=!g.paused;
    }else{
     Check(!g.paused&&get("round")==Round(),"Экран сменился, попробуй ещё раз");
     if(op=="next"&&tv)Advance();
     else if(op=="pick"&&g.phase=="board"&&(g.demo||(id>=0&&g.players[id].team==g.turn)))Pick(Number(v,0,g.board.Count-1));
     else if(op=="buzz"&&id>=0)Press(id);
     else if(op=="answer"&&id>=0)Answer(id,v,Number(get("bet"),0,300));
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
   bool visible=c!=null&&phase!="warm"&&phase!="stake"&&(!actor||result||judge||secret);
   return new{tv,id,team,g.demo,g.speed,g.leader,buzzed=g.buzz.Contains(team),tied=g.buzz.Count>1,
    picture=visible&&c.pic>0,columns=g.board.Count/8,g.rev,phase,g.paused,g.teams,g.score,g.turn,g.used,g.delta,g.ready,round=Round(),
    ms=g.paused?g.remaining:Math.Max(0,g.end-Now),urls=tv?addresses:null,
    users=g.players.Select((p,i)=>new{p.name,p.team,pin=tv&&g.paused?Pin(i):""}).ToArray(),
    board=phase=="board"?g.board.Select(x=>new{x.kind,x.value}).ToArray():null,
    tracks=tv&&phase=="lobby"?Scan():0,
    set=c!=null?c.part:0,
    kind=c==null?"":c.kind,q=visible&&(phase!="buzz"||tv)?(HasAudio()?"Какой трек звучит?":c.q):"",opts=visible&&phase!="buzz"&&(phase!="solo"||team==g.leader)?Options(c):null,price=c==null?0:c.value,
    who=actor?Actor().name:"",acting=actor?Actor().team:-1,secret,
    audio=visible&&HasAudio(),hint=visible&&tv&&HasAudio()?c.q:"",spin=result?g.spin:-1,solution=result||judge?g.solution:"",
    revealed=(result||judge)?Enumerable.Range(0,3).Select(t=>At(g.answers,t)).ToArray():null,
    counts=result?g.counts:null,stakes=result?g.stake:null,mine=member?g.stake[team]:0,
    submitted=judge?g.votes.Keys.ToArray():g.answers.Keys.ToArray(),
    sent=member&&(judge?g.votes.ContainsKey(team):g.answers.ContainsKey(Active==6?id:team)),
    total=g.board.Count+g.deck.Count+g.board.Count/Interval,num=g.used.Count+g.used.Count/Interval+(g.source=="deck"?g.index+1:g.source=="board"&&g.used.Count%Interval==0?-1:0)
   };
  }
 }
 static string Pin(int id){return (1000+Convert.ToUInt32(g.players[id].token.PadRight(8,'0').Substring(0,8),16)%9000).ToString();}
 static string Round(){return g.phase+"-"+g.used.Count+"-"+g.index+"-"+g.source+"-"+g.attempt;}
 static void Send(Stream s,string type,byte[] data,int code=200){
  var h=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+(code==200?" OK":" Error")+"\r\nContent-Type: "+type+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: "+data.Length+"\r\n\r\n");
  s.Write(h,0,h.Length);s.Write(data,0,data.Length);
 }
 static void SendTrack(Stream output,string path,string range){
  using(var f=File.OpenRead(path)){
   long start=0,end=f.Length-1;
   var match=Regex.Match(range,@"^bytes=(\d+)-(\d*)$");
   if(match.Success){
    if(!long.TryParse(match.Groups[1].Value,out start)||start>end){Send(output,"text/plain",new byte[0],416);return;}
    long n;if(long.TryParse(match.Groups[2].Value,out n))end=Math.Min(end,n);
    if(start>end){Send(output,"text/plain",new byte[0],416);return;}
   }
   long left=end-start+1;
   string status=match.Success?"206 Partial Content\r\nContent-Range: bytes "+start+"-"+end+"/"+f.Length:"200 OK";
   byte[] h=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nAccept-Ranges: bytes\r\nContent-Type: audio/mpeg\r\nContent-Length: "+left+"\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n");
   output.Write(h,0,h.Length);f.Position=start;
   var buffer=new byte[32768];
   while(left>0){int read=f.Read(buffer,0,(int)Math.Min(left,buffer.Length));if(read==0)break;output.Write(buffer,0,read);left-=read;}
  }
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
   }else if(path=="/"||path=="/app.js"||path=="/style.css"||path=="/qr.js"){
    string type=path=="/"?"text/html":path.EndsWith("js")?"text/javascript":"text/css";
    Send(s,type+"; charset=utf-8",Encoding.UTF8.GetBytes(Read(path=="/"?"index.html":path.Substring(1))));
    }else if(path=="/picture"){
    int pic;lock(gate){pic=g.card==null?0:g.card.pic;}
    if(pic>0)Send(s,"image/jpeg",Convert.FromBase64String(illustrations[pic-1]));else Send(s,"text/plain",new byte[0],404);
   }else if(path=="/audio"&&local&&HasAudio()){
    string file=g.card.audio;
    if(Exists(file))SendTrack(s,Path.Combine(MusicDir,file),h("Range"));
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
   catch{Console.WriteLine("Не читается party.json. Проверьте резервную копию party.json.bak");return;}
   if(g.buzz==null){
    g.buzz=new List<int>();g.leader=-1;
    foreach(var item in g.deck.Concat(new[]{g.card}).Where(x=>x!=null&&x.audio!=null)){
     int slot;if(int.TryParse(item.audio,out slot)){item.audio=slot.ToString("00")+".mp3";item.part=slot>10?2:1;}
    }
   }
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
