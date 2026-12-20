
const WebSocket=require('ws');
const ws=new WebSocket('wss://adalia.139-162-148-165.sslip.io/ws');
ws.on('open',()=>{console.log('open'); ws.send(JSON.stringify({type:'setup',callSid:'CA_wss_test'})); ws.send(JSON.stringify({type:'prompt',voicePrompt:'ship zero zero zero two',last:true}));});
ws.on('message',d=>console.log('msg', d.toString().slice(0,120)));
ws.on('close',(c,r)=>console.log('close',c,r.toString()));
ws.on('error',e=>console.log('err',e.message));
ws.on('unexpected-response',(req,res)=>console.log('unexpected', res.statusCode));
setTimeout(()=>process.exit(0),6000);
