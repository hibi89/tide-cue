const {SmartSpectraSDK,MetricType,CameraSelection,decodeMetrics}=require('@smartspectra/node-sdk')
let sdk,closing=false
async function close(){
 if(closing)return
 closing=true
 try{await sdk?.stopAsync()}catch{}
 try{await sdk?.destroy()}catch{}
 process.exit()
}
process.on('disconnect',close)
process.on('message',m=>{
 if(m.stop)return close()
 if(sdk)return
 try{
  sdk=new SmartSpectraSDK({apiKey:m.key,requestedMetrics:[MetricType.BLINKING],enableTelemetry:false,enableAccumulatedOutput:false})
  sdk.on('error',()=>{process.send({error:true});close()})
  sdk.on('metrics',buf=>{
   const a=decodeMetrics(buf).face?.blinking||[]
   if(a.length)process.send({samples:a.map(x=>[String(x.timestamp),!!x.detected])})
  })
  sdk.useCamera(CameraSelection.default)
  sdk.start()
 }catch{process.send({error:true});close()}
})
