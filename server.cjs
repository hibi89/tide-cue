const http=require('node:http'),fs=require('node:fs'),{fork}=require('node:child_process')
const url='http://127.0.0.1:4187'
let child,client,deadline,owner
const send=x=>client?.write('data: '+JSON.stringify(x)+'\n\n')
function stop(){
 if(!child)return
 const c=child
 if(c.connected)c.send({stop:true})
 setTimeout(()=>{if(c.exitCode===null)c.kill()},2500).unref()
 clearTimeout(deadline)
}
const app=http.createServer(async(req,res)=>{
 const route=req.url
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; style-src 'unsafe-inline'; form-action 'none'")
 res.setHeader('Referrer-Policy','no-referrer')
 function done(code,body=''){res.writeHead(code);res.end(body)}
 if('http://'+req.headers.host!==url)return done(403)
 if(req.method==='GET'){
  if(route==='/events'){
   if(client)return done(409)
   client=res;res.writeHead(200,{'Content-Type':'text/event-stream'});send({ready:true})
   res.on('close',()=>{if(client===res){client=null;stop()}});return
  }
  if(!['/','/app.js','/scene.js'].includes(route))return done(404)
  res.setHeader('Content-Type',route==='/'?'text/html; charset=utf-8':'text/javascript')
  return done(200,fs.readFileSync(route==='/'?'index.html':'.'+route))
 }
 if(req.method!=='POST'||req.headers.origin!==url)return done(403)
 if(route==='/stop'){stop();return done(200)}
 if(route==='/film'){
  if(!owner||req.headers['x-film']!==owner)return done(403)
  owner=null
  fs.mkdirSync('outputs',{recursive:true})
  const file='outputs/Live-'+Date.now()+'.webm'
  const out=fs.createWriteStream(file,{flags:'wx'})
  out.on('error',()=>done(500));out.on('finish',()=>done(200,file))
  req.pipe(out);return
 }
 if(route!=='/start'||child||!client)return done(409)
 let key=''
 for await(const b of req){key+=b;if(key.length>2048)return done(400)}
 if(!key.trim()||child||!client)return done(400)
 const c=child=fork('./sensor.cjs',[],{stdio:['ignore','ignore','ignore','ipc'],windowsHide:true})
 owner=require('node:crypto').randomUUID()
 c.on('message',send)
 c.once('exit',()=>{if(child===c){child=null;clearTimeout(deadline);send({ended:true})}})
 c.send({key:key.trim()});key=''
 deadline=setTimeout(stop,60000)
 done(200,owner)
})
app.listen(4187,'127.0.0.1',()=>console.log(url))
