// Draw the valley at low resolution to match the village sprites.
(() => {
let state = 657;
const rand = () => (state = state * 16807 % 2147483647) / 2147483647;
const table = Array.from({length:65536},rand);
const sample=(x,y)=>table[(x+256*y)&65535];
function noise(x,y) {
 const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
 return (sample(a,b)*(1-u)+sample(a+1,b)*u)*(1-v)+(sample(a,b+1)*(1-u)+sample(a+1,b+1)*u)*v;
}
function pixel(ctx,x,y,color,w=1,h=1) {
 ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
}
const el=document.querySelector('#valley'), c=el.getContext('2d');
function draw(){
 state=825;
 const w=el.width=Math.round(el.clientWidth/2.7),h=el.height=Math.round(el.clientHeight/2.7);
 const box=el.getBoundingClientRect();
 const ground=[...document.querySelectorAll('.landmark img')].map(img=>{
   const r=img.getBoundingClientRect();
   return Math.round(h*(r.top+r.height*.87-box.top)/box.height);
 });
 const y0=ground[0],y1=ground[4];
 const colors=['#222322','#292b2a','#313432','#393e3b','#464c47','#555955','#726c60','#95836b','#b79876','#d6b889'];
 const rect=(x,y,width,height,color)=>pixel(c,Math.round(x),Math.round(y),color,width,height);
 const R=n=>Math.floor(rand()*n);
 for(let y=0;y<h;y++)rect(0,y,w,1,colors[Math.min(9,Math.floor(Math.pow(y/y0,1.4)*14))]);
 for(let i=0;i<w*y0/580;i++){let x=R(w),y=R(y0*.48);
 if(y<y0*.42 && x>w*.17 && x<w*.83)continue;
 if(i%24===0){rect(x-1,y,3,1,'#efa870');rect(x,y-1,1,3,'#efa870')}
 rect(x,y,1,1,i%3?'#a6aa9f':'#fff2bb')}
 // A small moon above the western ridge.
 const mx=Math.round(w*.115),my=Math.round(y0*.27);
 for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++)
   if(i*i+j*j<51 && (i-4)**2+(j+3)**2>38)rect(mx+i,my+j,1,1,'#f4d399');
 for(let i=0;i<14;i++){
  let x=R(w),y=Math.floor(y0*.51)+R(y0*.33);
  for(let j=0;j<9;j++)rect(x+R(37)-18,y+R(7),R(36)+4,1+R(3),j%4?'#ba9676':'#dfbe8b')
 }
 const peaks=['#89745e','#656354','#414c43','#303a34','#252e2a'];
 peaks.forEach((color,i)=>{
 for(let x=0;x<w;x++){
 const t=x/w;
 const n=noise(t*8+i,3*i+7)*.6+noise(t*26,i+72)*.29+noise(t*61,i+83)*.11;
 const y=Math.round(y0*(.73+i*.076-.28*n-.11*Math.abs(t-.5)));
 rect(x,y,1,h-y,color);
 if(i<2)rect(x,y,1,Math.floor(n*8)+1,i?'#82705e':'#b39572');
 if(i>1&&x%4===0){
 const size=5+R(i*5);
 for(let j=0;j<size;j++){
 const a=Math.floor((j+2*(j%4))*.18);
 rect(x-a,y-size+j,2*a+1,1,color)}
 }
 }});
 function meadow(y,depth){
 for(let x=0;x<w;x++){
  const top=y+Math.round(noise(x/24,51)*5)-3;
  rect(x,top,1,h-top,'#20241f');
  rect(x,top,1,3+R(3),'#8c9d49');
  rect(x,top+4,1,depth,'#364938');
  rect(x,top+5+R(3),1,Math.max(3,depth-7),'#78503c');
  if(R(3)===1)rect(x,top-1-R(2),1,3,'#cdba53');
  if(R(6)===1)rect(x,top+7+R(5),R(4)+1,1,'#b77e4e');
  if(x%3===0)rect(x,top+depth+4,3,R(11),'#282d25');
 }
 }
 meadow(y0,14);if(y0!==y1)meadow(y1,14);
 for(let i=0;i<100;i++)rect(R(w),y1+R(h-y1),R(5)+1,1,i%6?'#444531':'#c69246');
 for(let x=0;x<w;x++){
 const ht=Math.round(5+noise(x/21,45)*12+R(4));
 rect(x,h-ht,1,ht,'#1c1c19')
 }
}
draw();
let timer;
new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(draw,60)}).observe(el);
})();
