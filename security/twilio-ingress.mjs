// Uses the official Twilio SDK; no production credential is included.
// Instantiate with a securely provisioned token on a dedicated production line.
import twilio from "twilio";

export function createTwilioIngress({ authToken, accountSid, number, tenantId, publicOrigin, ttlMs=300000, now=Date.now }) {
  if (!authToken || !/^AC[0-9a-f]{32}$/i.test(accountSid||"") || !/^\+[1-9]\d{6,14}$/.test(number||"") || !/^[a-z0-9_-]+$/i.test(tenantId||"")) {
    throw new Error("Signed Twilio ingress requires a token, account SID, E.164 number and configured tenant");
  }
  const origin=new URL(publicOrigin);
  if(origin.protocol!=="https:" || origin.pathname!=="/" || origin.search || origin.hash || origin.username || origin.password) {
    throw new Error("Signed Twilio ingress requires a canonical HTTPS origin");
  }
  const canonical=origin.origin;
  const pending=new Map();
  const rawPath=req=>typeof req.url==="string" && req.url.startsWith("/") && !req.url.startsWith("//") && !req.url.includes("#") ? req.url : null;
  const header=req=>typeof req.headers["x-twilio-signature"]==="string" ? req.headers["x-twilio-signature"] : "";
  const validate=(req,scheme,params)=>{
    const path=rawPath(req),signature=header(req);
    if(!path || !signature)return false;
    try { return twilio.validateRequest(authToken,signature,scheme+origin.host+path,params); }
    catch { return false; }
  };
  const requestedTenantOkay=req=>{
    const p=rawPath(req);
    if(!p)return false;
    const all=new URL(p,canonical).searchParams.getAll("tenant");
    return all.length===0 || (all.length===1 && all[0]===tenantId);
  };
  const formParams=raw=>{
    const params=Object.create(null);
    for(const [k,v] of new URLSearchParams(raw)){
      if(!Object.hasOwn(params,k))params[k]=v;
      else if(Array.isArray(params[k]))params[k].push(v);
      else params[k]=[params[k],v];
    }
    return params;
  };
  function verifyForm(req,raw) {
    if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers["content-type"]||"") ||
       typeof raw!=="string" || Buffer.byteLength(raw)>200000 || !requestedTenantOkay(req)) return null;
    const params=formParams(raw);
    if(!validate(req,"https://",params) || params.AccountSid!==accountSid || params.To!==number) return null;
    return params;
  }
  function authorizeVoice(req,raw) {
    const params=verifyForm(req,raw);
    if(!params || !/^CA[0-9a-f]{32}$/i.test(params.CallSid||"") || typeof params.From!=="string")return null;
    for(const [id,v] of pending)if(v.expires<=now())pending.delete(id);
    const previous=pending.get(params.CallSid);
    if(previous?.used || (previous && (previous.from!==params.From || previous.to!==params.To)))return null;
    if(!previous && pending.size>=1000)return null;
    if(!previous)pending.set(params.CallSid,{from:params.From,to:params.To,expires:now()+ttlMs,used:false});
    return {tenantId,host:origin.host};
  }
  function authorizeUpgrade(req) {
    if(!requestedTenantOkay(req))return false;
    // The handshake's URL is either the canonical WSS URL or its HTTPS upgrade
    // representation. Both candidates bind the configured host and exact raw path.
    return validate(req,"wss://",{}) || validate(req,"https://",{});
  }
  function authorizeSetup(message) {
    if(!message || typeof message.callSid!=="string")return null;
    const record=pending.get(message.callSid);
    if(!record || record.used || record.expires<=now())return null;
    if(message.customParameters?.tenant && message.customParameters.tenant!==tenantId)return null;
    if(message.accountSid && message.accountSid!==accountSid)return null;
    if(message.from && message.from!==record.from)return null;
    if(message.to && message.to!==record.to)return null;
    record.used=true;
    return {tenantId,from:record.from,to:record.to};
  }
  return Object.freeze({tenantId,authorizeVoice,authorizeUpgrade,authorizeSetup,authorizeSms:verifyForm});
}
