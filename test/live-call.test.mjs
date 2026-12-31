import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./helpers.mjs";
import { mountTwilioRelay } from "../twilio_relay.mjs";

// Caller lines adapted from 31 Dec 2026 call; synthetic replay, not a phone call.
test("strategy detail survives follow-ups and a spoken number is saved", async (t) => {
  const f = await fixture(t, mountTwilioRelay);
  let n = 0;
  const say = async (text) => { f.prompt(text); await f.waitReply(++n); return f.replies[n - 1].token; };
  await say("I need a customer pipeline system");
  f.send({ type: "interrupt" });
  await say("Just leave the fridge. I suggest we do social media marketing");
  await say("Give me a plan to run social media, 90% AI driven and 10% human");
  f.send({ type: "interrupt" });
  const repeat = await say("My main goal is to consolidate all my companies into one entity for marketing");
  assert.doesNotMatch(repeat, /How many platforms/);
  await say("My name is Test Person");
  assert.equal(f.tenants()[0].crm.leads?.length || 0, 0, "waits for a number");
  await say("zero seven zero zero one one one two two two");
  const [lead] = f.tenants()[0].crm.leads;
  assert.equal(lead.phone, "0700111222");
  assert.match(lead.note, /90% AI driven and 10% human/);
  assert.match(lead.note, /consolidate all my companies/);
  assert.doesNotMatch(lead.note, /customer pipeline/);
});

test("unrelated reply after number prompt cannot silently commit caller ID",async t=>{
  const f=await fixture(t,mountTwilioRelay,{callerNumber:"+12025550101"});
  let n=0; const say=async text=>{f.prompt(text);await f.waitReply(++n);return f.replies[n-1].token;};
  await say("I need social media and SEO for my business");
  await say("I need one central marketing team for all subsidiaries");
  await say("My name is Test Person");
  assert.equal(f.tenants()[0].crm.leads?.length||0,0);
  assert.match(await say("The number of companies is close to 12"),/contact number/);
  assert.equal(f.tenants()[0].crm.leads?.length||0,0);
  assert.match(await say("Our internal reference number is 12345"),/contact number/);
  assert.equal(f.tenants()[0].crm.leads?.length||0,0);
  await say("zero seven zero zero one one one two two two");
  const [lead]=f.tenants()[0].crm.leads;
  assert.equal(lead.phone,"0700111222");
  assert.match(lead.note,/number of companies is close to 12/);
  assert.doesNotMatch(lead.note,/zero seven zero/);
});

test("caller-ID alternative requires explicit caller consent and a valid number",async t=>{
  const f=await fixture(t,mountTwilioRelay,{callerNumber:"+12025550101"});
  let n=0; const say=async text=>{f.prompt(text);await f.waitReply(++n);return f.replies[n-1].token;};
  await say("I need social media and SEO");
  await say("Instagram and LinkedIn for more leads");
  await say("My name is Test Person");
  assert.equal(f.tenants()[0].crm.leads?.length||0,0);
  await say("Use this number");
  assert.equal(f.tenants()[0].crm.leads[0].phone,"+12025550101");
});

test("complete adapted live call retains 90/10 operating split, consolidation, centralized marketing and company count",async t=>{
  const f=await fixture(t,mountTwilioRelay);
  let n=0;const say=async text=>{f.prompt(text);await f.waitReply(++n);return f.replies[n-1].token;};
  await say("How much do you charge for a consultation");
  f.send({type:"interrupt"});
  await say("Just leave the fridge. I suggest we do social media marketing.");
  f.send({type:"interrupt"});
  await say("Could you give me a good plan of how I can run social media for my company, and you are doing 90% AI driven, 10% human intervention.");
  await say("My main goal is to consolidate all my companies into one single entity.");
  f.send({type:"interrupt"});
  assert.doesNotMatch(await say("And I have one company running marketing for us."),/How many platforms/);
  await say("They are close to 12 companies.");
  await say("Yes. My name is Test Person.");
  assert.equal(f.tenants()[0].crm.leads?.length||0,0);
  await say("My number is zero seven zero zero one one one two two two");
  const [lead]=f.tenants()[0].crm.leads;
  assert.equal(lead.phone,"0700111222");
  assert.match(lead.note,/90% AI driven, 10% human intervention/);
  assert.match(lead.note,/consolidate all my companies into one single entity/);
  assert.match(lead.note,/one company running marketing for us/);
  assert.match(lead.note,/12 companies/);
  assert.doesNotMatch(lead.note,/charge for a consultation|Test Person|zero seven zero/);
  assert.equal(lead.service,"smm");
  assert.equal(f.tenants()[0].crm.leads.length,1);
  assert.deepEqual(f.tenants()[1].crm,{});
});
