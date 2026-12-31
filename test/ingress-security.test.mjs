import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {once} from "node:events";
import twilio from "twilio";
import WebSocket from "ws";
import {createTwilioIngress} from "../security/twilio-ingress.mjs";
import {mountTwilioRelay} from "../twilio_relay.mjs";
import {sleep} from "./helpers.mjs";

const token="synthetic-unit-test-not-a-real-token";
const accountSid="AC"+"a".repeat(32);
const number="+12025550101";
const from="+12025550102";
const origin="https://example.invalid";
const tenantId="qa-only";
const config={authToken:token,accountSid,number,tenantId,publicOrigin:origin};
const signature=(url,params={})=>twilio.getExpectedTwilioSignature(token,url,params);
const form=(sid="CA"+"1".repeat(32),extra={})=>({CallSid:sid,AccountSid:accountSid,To:number,From:from,...extra});

async function secured(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"adalia-signed-"));
  fs.writeFileSync(path.join(dir,"tenants.json"),JSON.stringify({tenants:[{id:tenantId,name:"QA Tenant",crm:{}},{id:"other",name:"Other tenant",crm:{}}]}));
  const sendJson=(res,status,obj)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(obj));};
  const readBody=async req=>{let raw="";for await(const chunk of req)raw+=chunk;return raw;};
  const server=http.createServer((req,res)=>{relay.handle(req,res).catch(()=>{if(!res.headersSent)sendJson(res,500,{ok:false});});});
  const relay=mountTwilioRelay({server,dataDir:dir,sendJson,readBody,requireTwilioSignatures:true,twilioIngress:createTwilioIngress(config)});
  server.listen(0,"127.0.0.1");await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port;
  const clients=[];
  t.after(()=>{for(const ws of clients)ws.terminate();server.close();fs.rmSync(dir,{recursive:true,force:true});});
  const post=(route,params,sig)=>fetch(base+route,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded",...(sig?{"x-twilio-signature":sig}:{})},body:new URLSearchParams(params)});
  const connect=(route,sig)=>{const ws=new WebSocket(base.replace("http:","ws:")+route,{headers:sig?{"x-twilio-signature":sig}:{}});clients.push(ws);return ws;};
  return {relay,dir,post,connect,tenants:()=>JSON.parse(fs.readFileSync(path.join(dir,"tenants.json"),"utf8")).tenants};
}
async function denied(ws) {
  const [status]=await new Promise((resolve,reject)=>{
    ws.once("unexpected-response",(_,response)=>{response.resume();ws.terminate();resolve([response.statusCode]);});
    ws.on("error",()=>{});
    ws.once("open",()=>{ws.close();reject(new Error("unexpected unauthenticated upgrade"));});
  });
  assert.equal(status,403);
}
test("fails closed when production verifier is missing; token/tenant configuration is mandatory",()=>{
  assert.throws(()=>mountTwilioRelay({server:http.createServer(),requireTwilioSignatures:true}),/must be configured/);
  assert.throws(()=>createTwilioIngress({...config,authToken:""}),/requires/);
  assert.throws(()=>createTwilioIngress({...config,publicOrigin:"http://example.invalid"}),/HTTPS origin/);
});
test("SDK signature verification rejects unsigned, modified, cross-tenant and wrong-number webhooks",async t=>{
  const f=await secured(t);const route="/twil/voice";const p=form();
  assert.equal((await f.post(route,p)).status,403);
  assert.equal((await f.post(route,{...p,From:"+12025550103"},signature(origin+route,p))).status,403);
  const otherRoute=route+"?tenant=other";
  assert.equal((await f.post(otherRoute,p,signature(origin+otherRoute,p))).status,403);
  const wrong=form(undefined,{To:"+12025550103"});
  assert.equal((await f.post(route,wrong,signature(origin+route,wrong))).status,403);
  const wrongAccount=form(undefined,{AccountSid:"AC"+"b".repeat(32)});
  assert.equal((await f.post(route,wrongAccount,signature(origin+route,wrongAccount))).status,403);
  const ok=await f.post(route,p,signature(origin+route,p));
  assert.equal(ok.status,200);
  assert.match(await ok.text(),/AI assistant for QA Tenant/);
});
test("unsigned and altered WebSocket handshakes rejected using the official SDK",async t=>{
  const f=await secured(t);
  const route="/twil/ws?tenant=qa-only";
  await denied(f.connect(route));
  await denied(f.connect(route,"invalid"));
  const other="/twil/ws?tenant=other";
  await denied(f.connect(other,signature("wss://example.invalid"+other)));
});
test("valid signed ingress binds one call to its tenant; forged setup cannot write CRM",async t=>{
  const f=await secured(t);
  const p=form(), voice="/twil/voice", route="/twil/ws?tenant=qa-only", sig=signature("wss://example.invalid"+route);
  assert.equal((await f.post(voice,p,signature(origin+voice,p))).status,200);
  const forged=f.connect(route,sig);await once(forged,"open");
  forged.send(JSON.stringify({type:"setup",callSid:p.CallSid,customParameters:{tenant:"other"},from,to:number}));
  await once(forged,"close");
  assert.equal(f.relay.calls.size,0);
  const ws=f.connect(route,sig);await once(ws,"open");
  const replies=[];ws.on("message",raw=>replies.push(JSON.parse(raw)));
  ws.send(JSON.stringify({type:"setup",callSid:p.CallSid,customParameters:{tenant:tenantId},from,to:number}));
  await sleep(50);assert.equal(f.relay.calls.size,1);
  const say=async(text,n)=>{ws.send(JSON.stringify({type:"prompt",voicePrompt:text,last:true}));for(let i=0;i<100&&replies.length<n;i++)await sleep(15);assert.equal(replies.length,n);};
  await say("I want social media and SEO",1);
  await say("Instagram and LinkedIn for leads",2);
  await say("My name is Test Person, number +1 202 555 0101",3);
  const [own,other]=f.tenants();assert.equal(own.crm.leads.length,1);assert.equal(own.crm.leads[0].callSid,p.CallSid);assert.deepEqual(other.crm,{});
  const replay=f.connect(route,sig);await once(replay,"open");
  replay.send(JSON.stringify({type:"setup",callSid:p.CallSid,customParameters:{tenant:tenantId},from,to:number}));
  await once(replay,"close");
  assert.equal(f.tenants()[0].crm.leads.length,1);
});
test("signed SMS requires correct account and receiving line; no outbound request executed",async t=>{
  const f=await secured(t);const route="/twil/sms",p={AccountSid:accountSid,To:number,From:from,Body:"Synthetic QA message",MessageSid:"SM"+"1".repeat(32)};
  assert.equal((await f.post(route,p)).status,403);
  assert.equal((await f.post(route,p,signature(origin+route,p))).status,200);
});
test("expired signed call receipt cannot authorize a setup",()=>{
  let time=1000; const verifier=createTwilioIngress({...config,ttlMs:100,now:()=>time});
  const p=form();const route="/twil/voice";const req={url:route,headers:{"content-type":"application/x-www-form-urlencoded","x-twilio-signature":signature(origin+route,p)}};
  assert.ok(verifier.authorizeVoice(req,new URLSearchParams(p).toString()));
  time+=101;assert.equal(verifier.authorizeSetup({callSid:p.CallSid,customParameters:{tenant:tenantId}}),null);
});
