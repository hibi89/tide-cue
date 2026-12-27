const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
test('Live input requires open eyes, a rising edge and a 1.95 s interval',()=>{
 let t=1,receive,lights=0,stops=0,timeout
 const ui={},ctx={document:{getElementById:k=>ui[k]??={}},window:{addEventListener(){}},
 performance:{now:()=>t*1000},draw:(_,mode,n)=>lights=n,setInterval(){},setTimeout:f=>timeout=f,
 EventSource:class{set onmessage(f){receive=f}},fetch:async()=>{stops++}}
 vm.createContext(ctx)
 const run=s=>vm.runInContext(s,ctx)
 run(fs.readFileSync('app.js','utf8'))
 assert.equal(stops,0);assert.equal(ui.go.disabled,true)
 run("reset('live')")
 function sample(sec,state){t=sec;receive({data:JSON.stringify({samples:[[String(sec),state]]})});run('frame()');return lights}
 assert.equal(sample(2,true),0);sample(3,false);assert.equal(sample(4,true),1)
 assert.equal(sample(6,true),1);sample(6.1,false);assert.equal(sample(6.2,true),2)
 sample(6.3,false);assert.equal(sample(7,true),2);sample(8,false);assert.equal(sample(8.2,true),3)
 timeout();assert.equal(stops,1);assert.equal(ui.consent.checked,false)
})
