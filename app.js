const $=id=>document.getElementById(id)
let mode='off',count=0,last=-100,tracked=0,prev=false,ready=false,rec,lock=false,stamp='',isOpen=false
const now=()=>performance.now()/1000
function buttons(){
 $('go').disabled=lock||!ready||!$('key').value.trim()||!$('consent').checked||mode!=='off'
 $('stop').disabled=mode==='off'
 for(const id of ['consent','capture','key','practice'])$(id).disabled=mode!=='off'||lock
}
function frame(){draw(now(),mode,count,last,now()-tracked<2&&tracked>0)}
setInterval(frame,1000/30)
function reset(m){
 mode=m;count=0;last=-100;tracked=0;prev=false;isOpen=false;stamp='';buttons();frame()
}
function finish(message){
 if(mode==='live')fetch('/stop',{method:'POST'}).catch(()=>{})
 if(rec&&rec.state==='recording'){lock=true;rec.stop()}
 $('key').value='';$('consent').checked=false;$('capture').checked=false
 reset('off');$('msg').textContent=message
}
function hit(){
 if(count>=3||now()-last<1.95)return
 count++;last=now()
 if(count===3&&mode==='live')setTimeout(()=>{if(mode==='live'&&count===3)finish('Home · camera off')},4400)
}
const feed=new EventSource('/events')
feed.onmessage=e=>{
 const x=JSON.parse(e.data)
 if(x.ready){ready=true;buttons()}
 if(mode!=='live')return
 if(x.ended||x.error){finish(x.error?'SDK error · check key and webcam':'Session ended');return}
 for(const [ts,blink] of x.samples||[]){
  if(stamp===ts&&ts!=='0')continue
  stamp=ts;tracked=now()
  if(!blink)isOpen=true
  if(isOpen&&blink&&!prev)hit()
  prev=blink
 }
}
feed.onerror=()=>{ready=false;if(mode==='live')finish('Connection lost');buttons()}
for(const k of ['key','consent'])$(k).oninput=buttons
$('stop').onclick=()=>finish('Camera off')
$('practice').onclick=()=>{
 reset('demo');$('msg').textContent='Preview · no live data'
 const start=now()
 let id=setInterval(()=>{
 if(mode!=='demo'){clearInterval(id);return}
 if(now()-start>3+3.5*count)hit()
 if(now()-start>15){clearInterval(id);finish('Camera off')}
 },50)
}
$('go').onclick=async()=>{
 if($('go').disabled)return
 const key=$('key').value.trim();$('key').value=''
 reset('live');$('msg').textContent='Starting SDK…'
 try{
 const response=await fetch('/start',{method:'POST',body:key})
 if(!response.ok)throw Error()
 const token=await response.text()
 if(mode!=='live'){await fetch('/stop',{method:'POST'});return}
 if($('capture').checked){
 const stream=canvas.captureStream(30),chunks=[]
 rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:7500000})
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=async()=>{
 stream.getTracks().forEach(t=>t.stop())
 const blob=new Blob(chunks,{type:'video/webm'})
 try{
 const r=await fetch('/film',{method:'POST',body:blob,headers:{'X-Film':token}})
 if(!r.ok)throw Error()
 $('msg').textContent+=' · '+await r.text()
 }catch{$('msg').textContent+=' · save failed'}
 lock=false;buttons()
 }
 rec.start(1000)
 }
 $('msg').textContent='Camera on · max 60s'
 }catch{finish('Could not start · check local server')}
}
window.addEventListener('pagehide',()=>{if(mode==='live')navigator.sendBeacon('/stop');feed.close()})
buttons();frame()
