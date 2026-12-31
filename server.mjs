// Local reproducibility harness, NOT the live production HTTP host.
// Binds loopback only, uses synthetic CRM fixtures, and has no public data routes.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mountTwilioRelay } from "./twilio_relay.mjs";

export function createDemoServer({ dataDir = path.resolve(".demo-data") } = {}) {
  fs.mkdirSync(dataDir,{recursive:true,mode:0o700});
  const tenantFile = path.join(dataDir,"tenants.json");
  if (!fs.existsSync(tenantFile)) fs.writeFileSync(tenantFile,JSON.stringify({
    tenants:[{id:"digitalden",name:"Digital Den (synthetic judge fixture)",crm:{}}]
  }),{mode:0o600});
  function sendJson(res,status,obj) {
    res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});
    res.end(JSON.stringify(obj));
  }
  const server = http.createServer(async(req,res)=>{
    const pathname = new URL(req.url,"http://localhost").pathname;
    const allowed = (pathname==="/twil/info" && req.method==="GET") ||
      (pathname==="/twil/voice" && req.method==="POST");
    if (!allowed) return sendJson(res,404,{error:"not found"});
    try {
      if (!await relay.handle(req,res) && !res.writableEnded) sendJson(res,404,{error:"not found"});
    } catch { if (!res.headersSent) sendJson(res,500,{error:"request failed"}); }
  });
  const relay = mountTwilioRelay({server,dataDir,sendJson,readBody:async()=>"",studioKey:"local-only-disabled"});
  return {server,relay};
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {server}=createDemoServer();
  server.listen(Number(process.env.PORT||3400),"127.0.0.1",()=>console.log("Adalia synthetic judge harness: http://127.0.0.1:"+server.address().port));
}
