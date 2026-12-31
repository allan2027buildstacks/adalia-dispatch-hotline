import test from "node:test";
import assert from "node:assert/strict";
import { mountTwilioRelay } from "../experimental/scene4-relay.mjs";
import { fixture,sleep } from "./helpers.mjs";

const market="I want to promote home, commercial and industrial appliances across Kenya, then East Africa";
const clarification="Before we go on: retail customers or commercial buyers first?";
async function start(t,enabled=true){
  const f=await fixture(t,mountTwilioRelay,{enableScene4Interjection:enabled});
  f.prompt("I want social media marketing and SEO for Digital Den");
  await f.waitReply(1);return f;
}
for(let i=1;i<=5;i++)test("Scene 4 synthetic repeat "+i+" of 5 (not a real call)",async t=>{
  const f=await start(t);
  f.prompt("I want to promote our appliances",false,"start");
  f.prompt(market,false);
  await f.waitReply(2);
  assert.deepEqual(f.replies[1],{type:"text",token:clarification,last:true,interruptible:false});
  f.prompt(market+" and beyond",false);
  f.prompt(market+" and beyond",true);
  await sleep(85);assert.equal(f.replies.length,2,"original turn cannot produce another reply");
  f.prompt("Commercial buyers first");await f.waitReply(3);
  assert.match(f.replies[2].token,/commercial customers/);
  f.prompt("My name is Test Person, number 0700 111 222");await f.waitReply(4);
  const [tenant,other]=f.tenants();
  assert.equal(tenant.crm.leads.length,1);
  assert.match(tenant.crm.leads[0].note,/East Africa/);
  assert.match(tenant.crm.leads[0].note,/Buyer priority: commercial/);
  assert.equal(tenant.crm.leads[0].service,"smm");
  assert.deepEqual(other.crm,{});
  assert.equal(f.logs().filter(x=>x.event==="scene4_interjection_requested").length,1);
});
test("Scene 4 fallback asks only after completed turn when experiment disabled",async t=>{
  const f=await start(t,false);
  f.prompt(market,false);await sleep(80);assert.equal(f.replies.length,1);
  f.prompt(market);await f.waitReply(2);
  assert.equal(f.replies[1].token,clarification);
  assert.equal(f.replies[1].interruptible,true);
  f.prompt("Commercial buyers first");await f.waitReply(3);
  assert.match(f.replies[2].token,/commercial customers/);
});
test("Scene 4 retains a clear buyer answer merged into original finalized transcription",async t=>{
  const f=await start(t);
  f.prompt(market,false);await f.waitReply(2);
  f.prompt(market+". Commercial buyers first.");await f.waitReply(3);
  assert.match(f.replies[2].token,/commercial customers/);
  assert.equal(f.logs().filter(x=>x.event==="scene4_interjection_requested").length,1);
});
test("Scene 4 does not interject if the interim already identifies the buyer",async t=>{
  const f=await start(t);
  f.prompt(market+" for commercial buyers first",false);
  await sleep(90);assert.equal(f.replies.length,1);
  f.prompt(market+" for commercial buyers first");await f.waitReply(2);
  assert.doesNotMatch(f.replies[1].token,/retail customers or commercial buyers/);
});
