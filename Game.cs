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
 public int value;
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
 public bool demo,paused;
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
 static string Track(int id){return Path.Combine(dir,"Music",id.ToString("00")+".mp3");}
 static bool Exists(int id){
  var f=new FileInfo(Track(id));return f.Exists&&f.Length>0&&f.Length<=30000000;
 }
 static void Set(int start){
  var rows=Read("tracks").Trim().Split('\n').Select(x=>x.Trim().Split('|')).ToArray();
  foreach(int i in Mix(Enumerable.Range(start,10))){
   var a=rows[i-1];
   var options=Mix(rows.Where(z=>z[0]==a[0]&&z[3]!=a[3])).Take(3).Select(z=>z[3]).Concat(new[]{a[3]});
   g.deck.Add(new Card{kind="music",answer=a[3],audio=i.ToString(),q=a[4],opts=Mix(options),backup=Mix(new[]{a[3],a[5],a[6],a[7]}),value=200});
  }
 }
 static bool HasAudio(){return g.card!=null&&g.card.audio!=null&&Exists(int.Parse(g.card.audio));}
 static void Build(){
  var pool=Read(g.demo?"demo":"party").Split('\n').Where(x=>x.Trim()!="").Select(line=>{
   var a=line.Trim().Split('|');
   return new Card{kind=a[0],q=a[1],answer=a[2],opts=a.Length>3?Mix(a.Skip(2)):new string[0]};
  }).GroupBy(c=>c.kind).ToDictionary(x=>x.Key,x=>Mix(x));
  string[] kinds={"quiz","join","retro","movie","truth","hot","box","blitz"};
  int cols=g.demo?1:4;
  foreach(string k in kinds){
   for(int i=0;i<cols;i++){
    var c=pool[k][i];c.value=(i+1)*100;g.board.Add(c);
   }
  }
  foreach(string k in new[]{"music","poll","number","encore","act","final"}){
   int n=k=="final"?1:k=="act"?6:g.demo?1:5;
   if(k=="encore"){if(!g.demo)Set(11);continue;}
   if(k=="music"&&!g.demo){Set(1);continue;}
   foreach(var c in pool[k].Take(n)){c.value=300;g.deck.Add(c);}
  }
 }
 static int Limit(string k){
  switch(k){case "join":return 55;case "blitz":return 10;case "act":return 60;case "fortune":return 25;case "final":return 45;default:return 30;}
 }
 static void Begin(Card c,string src){
  g.source=src;g.card=c;g.answers.Clear();g.votes.Clear();g.spin=-1;g.solution="";
  g.counts=new int[4];g.delta=new int[3];g.stake=new int[3];
  if(c.kind=="act"){g.actor=g.deck.Take(g.index).Count(x=>x.kind=="act");Phase("intro",30);}
  else if(c.kind=="final")Phase("stake",30);
  else Phase("play",Limit(c.kind));
 }
 static void Next(){
  if(g.source=="board" && g.used.Count%(g.demo?4:8)==0){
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
   else Check((c.audio!=null&&!HasAudio()?c.backup:c.opts).Contains(a));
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
 static void Advance(){
  if(g.phase=="board")Pick(Mix(Enumerable.Range(0,g.board.Count).Except(g.used)).First());
  else if(g.phase=="result")Next();
  else if(g.phase!="end"&&g.phase!="lobby")Settle();
 }
 static void Tick(){
  lock(gate){
   if(!g.paused&&g.end>0&&Now>=g.end){Advance();Bots();Persist();}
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
     id=0;Build();Next();
    }else if(op=="remove"&&tv&&g.phase=="lobby"){g.players.RemoveAt(Number(v,0,g.players.Count-1));id=-1;}
    else if(op=="start"&&tv&&g.phase=="lobby"){
     Check(g.players.Count==6,"Нужны три пары");Build();Next();
    }else if(op=="pause"&&tv&&g.phase!="lobby"&&g.phase!="end"){
     if(!g.paused)g.remaining=Math.Max(1,g.end-Now);else g.end=Now+g.remaining;
     g.paused=!g.paused;
    }else{
     Check(!g.paused&&get("round")==Round(),"Экран сменился, попробуй ещё раз");
     if(op=="next"&&tv)Advance();
     else if(op=="pick"&&g.phase=="board"&&(g.demo||(id>=0&&g.players[id].team==g.turn)))Pick(Number(v,0,g.board.Count-1));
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
   bool visible=c!=null&&phase!="stake"&&(!actor||result||judge||secret);
   return new{tv,id,team,g.demo,g.rev,phase,g.paused,g.teams,g.score,g.turn,g.used,g.delta,g.ready,round=Round(),
    ms=g.paused?g.remaining:Math.Max(0,g.end-Now),urls=tv?addresses:null,
    users=g.players.Select((p,i)=>new{p.name,p.team,pin=tv&&g.paused?Pin(i):""}).ToArray(),
    board=phase=="board"?g.board.Select(x=>new{x.kind,x.value}).ToArray():null,
    tracks=tv&&phase=="lobby"?Enumerable.Range(1,20).Count(Exists):0,
    set=c!=null&&c.audio!=null?(int.Parse(c.audio)>10?2:1):0,
    kind=c==null?"":c.kind,q=visible?(HasAudio()?"Какой трек звучит?":c.q):"",opts=visible?(c.audio!=null&&!HasAudio()?c.backup:c.opts):null,price=c==null?0:c.value,
    who=actor?Actor().name:"",acting=actor?Actor().team:-1,secret,
    audio=visible&&HasAudio(),hint=visible&&tv&&HasAudio()?c.q:"",spin=result?g.spin:-1,solution=result||judge?g.solution:"",
    revealed=(result||judge)?Enumerable.Range(0,3).Select(t=>At(g.answers,t)).ToArray():null,
    counts=result?g.counts:null,stakes=result?g.stake:null,mine=member?g.stake[team]:0,
    submitted=judge?g.votes.Keys.ToArray():g.answers.Keys.ToArray(),
    sent=member&&(judge?g.votes.ContainsKey(team):g.answers.ContainsKey(Active==6?id:team)),
    total=g.board.Count+g.deck.Count+(g.demo?2:4),num=g.used.Count+g.used.Count/(g.demo?4:8)+(g.source=="deck"?g.index+1:g.source=="board"&&g.used.Count%(g.demo?4:8)==0?-1:0)
   };
  }
 }
 static string Pin(int id){return (1000+Convert.ToUInt32(g.players[id].token.PadRight(8,'0').Substring(0,8),16)%9000).ToString();}
 static string Round(){return g.phase+"-"+g.used.Count+"-"+g.index+"-"+g.source;}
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
   }else if(path=="/"||path=="/app.js"||path=="/style.css"||path=="/qr.js"){
    string type=path=="/"?"text/html":path.EndsWith("js")?"text/javascript":"text/css";
    Send(s,type+"; charset=utf-8",Encoding.UTF8.GetBytes(Read(path=="/"?"index.html":path.Substring(1))));
   }else if(path=="/audio"&&local&&HasAudio()){
    Send(s,"audio/mpeg",File.ReadAllBytes(Track(int.Parse(g.card.audio))));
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
