import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
export const sleep = (ms) => new Promise(resolve=>setTimeout(resolve,ms));
export async function fixture(t,mount,opts={}) {
  const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),"adalia-synthetic-"));
  fs.writeFileSync(path.join(dataDir,"tenants.json"),JSON.stringify({tenants:[{id:"qa-only",name:"QA Test Tenant",crm:{}},{id:"untouched",name:"Other synthetic tenant",crm:{}}]}));
  const server=http.createServer();
  const {callerNumber="TEST_ONLY",...relayOpts}=opts;
  const relay=mount({server,dataDir,...relayOpts});
  server.listen(0,"127.0.0.1"); await once(server,"listening");
  const ws=new WebSocket("ws://127.0.0.1:"+server.address().port+"/twil/ws?tenant=qa-only");
  const replies=[];
  ws.addEventListener("message",e=>replies.push(JSON.parse(e.data)));
  await once(ws,"open");
  t.after(async()=>{ws.close(); await sleep(40); server.close(); fs.rmSync(dataDir,{recursive:true,force:true});});
  const send=(m)=>ws.send(JSON.stringify(m));
  const waitReply=async n=>{for(let i=0;i<100;i++){if(replies.length>=n)return;await sleep(20);}throw Error("reply timeout "+n);};
  const prompt=(voicePrompt,last=true,turnState=last?"end":"interim")=>send({type:"prompt",voicePrompt,last,turnState});
  const logs=()=>fs.readFileSync(path.join(dataDir,"twilio_calls.jsonl"),"utf8").trim().split("\n").filter(Boolean).map(JSON.parse);
  const tenants=()=>JSON.parse(fs.readFileSync(path.join(dataDir,"tenants.json"),"utf8")).tenants;
  send({type:"setup",sessionId:"QA-session",callSid:"QA-synthetic-interrupt",from:callerNumber,customParameters:{tenant:"qa-only"}});
  await sleep(45);
  return {dataDir,ws,relay,replies,send,waitReply,prompt,logs,tenants};
}
