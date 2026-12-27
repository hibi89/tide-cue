const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const ink='#081829',cream='#ffedc3',gold='#ffbf64',mint='#7df4da'
const clamp=x=>Math.min(1,Math.max(x,0))
function path(points,col,w=0){g.beginPath();for(const [x,y] of points)g.lineTo(x,y);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function grad(y,end,cols){let a=g.createLinearGradient(0,y,0,end);cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a}
function glow(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,a)}
function label(txt,x,y,size,color=cream,font='Arial',weight=600){g.fillStyle=color;g.font=weight+' '+size+'px '+font;g.fillText(txt,x,y)}
function draw(t,m,count,last,tracked){
 const flash=Math.exp(-Math.max(t-last,0)*1.28),progress=(count-clamp(1-(t-last)/1.9)**2)/3
 box(0,0,1920,695,grad(0,695,['#051020','#152c4b','#55567a','#e28a78','#ffd784']))
 for(let j=0;j<155;j++){const x=j*967%1920,y=j*j*193%490;circle(x,y,j%8?1:2,'#ffefe375')}
 glow(1320,530,460,'#ff9a4f99');circle(1320,530,107,'#fff1c2')
 for(let i=0;i<17;i++){let x=((i*709+t*4)%2350)-420,y=385+i*17;path([[x,y],[x+345,y-6],[x+460,y],[x+240,y+3]],'#ffe1a532')}
 for(let j=0;j<3;j++){
 let a=[[0,700]]
 for(let x=0;x<2000;x+=10)a.push([x,600+j*39+31*Math.sin(x/170+j*3)+16*Math.cos(x/68)+6*Math.sin(x/17)-Math.max(0,x-1480)*.29])
 path([...a,[2000,700]],['#a36c7b','#5c536d','#243851'][j])
 }
 box(0,690,1920,390,grad(690,1080,['#34576d','#102f47','#061523']))
 for(let j=0;j<470;j++){
 let y=692+j*j*7.7%382,x=(j*983.35+16*Math.sin(t+j))%1950
 box(x,y,9+j%73,1+j%3,'#88b7c32b')
 }
 for(let i=0;i<96;i++){let y=691+i*2.9;box(1310+Math.sin(i*36+t)*i*1.83-35,y,18+i%9*9,2,'#ffbd7559')}
 // Signal station
 path([[1380,701],[1460,633],[1525,614],[1590,600],[1650,615],[1720,599],[1800,626],[1920,545],[1920,720]],ink)
 path([[1516,628],[1543,331],[1600,331],[1623,628]],'#ffe6b7')
 path([[1578,332],[1600,332],[1623,628],[1582,626]],'#b46a5e')
 for(let j=0;j<2;j++){let y=390+j*106;path([[1539-j*10,y],[1606+j*8,y],[1610+j*8,y+51],[1534-j*10,y+51]],'#ba4939')}
 for(let y of [362,465,569])box(1558,y,12,27,ink)
 box(1522,315,99,19,ink);box(1537,250,70,65,ink);box(1544,260,56,49,flash>.12?'#fffdd7':'#c58559')
 path([[1520,251],[1572,215],[1625,251]],ink);box(1570,186,4,35,ink)
 for(let i=0;i<3;i++){
 let x=1460+150*i,y=587+i%2*24;box(x,y,53,46,ink);path([[x-10,y],[x+25,y-28],[x+60,y]],'#833e3b')
 if(count>i){box(x+9,y+9,11,15,gold);glow(x+12,y+12,41,'#ffc365af')}
 }
 const bx=332+935*progress,by=788+6*Math.sin(t*1.7)
 if(flash>.001){
 g.save();g.globalAlpha=flash
 let a=g.createLinearGradient(1570,280,bx,by);a.addColorStop(0,'#fffbc5ed');a.addColorStop(1,'#ffdc6d24')
 path([[1572,280],[bx-210,by-96],[bx+114,by+20]],a);glow(bx,by-15,173,'#ffcd6777');g.restore()}
 glow(1572,280,82+flash*153,'#ffcb6999')
 g.save();g.translate(bx,by);g.rotate(.033*Math.sin(t*1.9))
 for(let i=0;i<6;i++)box(-120-i*18,5+i*5,128+i*18,2,'#aee4d466')
 path([[-114,-46],[132,-54],[86,2],[-74,2]],ink)
 path([[-109,-41],[124,-49],[115,-37],[-102,-32]],'#eb7549')
 box(-56,-102,89,55,cream);box(-64,-109,106,9,ink);box(-45,-95,63,28,ink);box(-12,-96,4,33,cream)
 box(-29,-174,5,65,ink);path([[-24,-172],[18,-163],[-24,-151]],'#ff7542')
 path([[-95,-46],[-26,-149],[77,-52]],ink,2)
 circle(-26,-179,6,gold);glow(-26,-179,22,'#ffec7daf');g.restore()
 box(0,0,1920,125,'#06132495')
 label('TIDE CUE',80,80,43);label('BUSAN    /    35° 09′ N',375,76,23,'#c1d0db','Consolas')
 const status=m==='live'?(tracked?'LIVE   /   BLINKING':'LIVE   /   ACQUIRING'):m==='demo'?'PREVIEW   /   SIMULATED':'CAMERA   /   OFF'
 circle(1450,63,9,m==='live'?mint:gold);label(status,1480,73,25,m==='live'?mint:gold,'Consolas')
 label(count===3?'Home again.':count?'Light the way.':'Bring her home.',77,281,103,cream,'Georgia','normal')
 label(m==='off'?'Three blinks. One last boat.':count===3?'All three windows are lit.':m==='demo'?'Simulated signals · camera off':'Blink naturally to signal the boat.',82,349,34,'#fff0da','Arial','normal')
 box(0,900,1920,180,'#061421eb')
 label('SMARTSPECTRA   /   BLINK',82,964,24,'#99b8ca','Consolas')
 label(m==='off'?'Waiting for consent':m==='demo'?'Rehearsal only':tracked?'Receiving signal':'Waiting for face data',83,1021,36)
 for(let i=0;i<3;i++){
 let x=765+i*183;box(x,974,159,6,i<count?gold:'#3d5061')
 label('0'+(i+1),x,956,21,i<count?cream:'#91adc0','Consolas')
 }
 label(count+' / 3',1460,1009,60,cream,'Georgia')
 label('LIGHTS',1647,1006,28,gold,'Consolas')
}
