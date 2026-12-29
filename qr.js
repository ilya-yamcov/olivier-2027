// QR Model 2, version 2-L, byte mode, mask 0. Single RS block.
function qr(url){
 const a=Array.from({length:25},()=>Array(25).fill(null)),bits=[];
 const put=(n,len)=>{for(let i=len-1;i>=0;i--)bits.push(n>>i&1)};
 if(url.length>32)throw Error('URL');
 put(4,4);put(url.length,8);for(let c of url)put(c.charCodeAt(0),8);put(0,4);
 for(let i=0;bits.length<272;i++)put(i%2?17:236,8);
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a=a<<1^(a&128?285:0)}return r}
 let gen=[1],pow=1;
 for(let i=0;i<10;i++){let p=gen.concat(0);gen.forEach((v,j)=>p[j+1]^=mul(v,pow));gen=p;pow=mul(pow,2)}
 let ecc=Array(10).fill(0);
 for(let i=0;i<272;i+=8){
  let x=bits.slice(i,i+8).reduce((r,b)=>r*2+b,0)^ecc.shift();ecc.push(0);
  for(let j=0;j<10;j++)ecc[j]^=mul(gen[j+1],x);
 }
 ecc.forEach(x=>put(x,8));
 for(let i=0;i<25;i++)a[6][i]=a[i][6]=1-i%2;
 for(let [x,y,r] of [[3,3,4],[21,3,4],[3,21,4],[18,18,2]]){
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   let d=Math.max(Math.abs(i),Math.abs(j));
   if(a[y+j]&&x+i>=0&&x+i<25)a[y+j][x+i]=+(r==4?d!=2&&d!=4:d!=1)
  }
 }
 for(let i=0;i<15;i++){
  let b=0x77c4>>i&1;
  a[i<6?i:i<8?i+1:i+10][8]=b;
  a[8][i<8?24-i:i==8?7:14-i]=b;
 }
 a[17][8]=1;
 let k=0,up=true;
 for(let x=24;x>0;x-=2){
  if(x==6)x--;
  for(let j=0;j<25;j++)for(let dx=0;dx<2;dx++){
   let y=up?24-j:j;
   if(a[y][x-dx]===null)a[y][x-dx]=(bits[k++]||0)^((x-dx+y+1)%2);
  }up=!up
 }
 return a;
}
function paintQR(url){
 const c=document.querySelector('#qr'),ctx=c.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,330,330);ctx.fillStyle='#061d21';
 qr(url).forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect(40+x*10,40+y*10,10,10)}))
}
