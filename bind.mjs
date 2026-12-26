// Bind-by-receipt: node bind.mjs <makefunAccountId>  (env PREDICTED_API_KEY, never commit it)
// Computes deterministic nonce mf1:<base32(sha256("makefun predicted bind v1\n<slug>\n<makefunAccountId>\n<agentId>"))>
// places far-below-touch resting limit order, writes signed PREDICTED.json {handle, order, receipt}.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
const slug="predicted-stocks-week-01", handle="arisu-steady-desk", agentId="agt_dm535tkwrfaubtdkl5v2zwhy2u";
const accountId=process.argv[2]; if(!accountId){console.error("usage: node bind.mjs <makefunAccountId>");process.exit(2)}
const digest=createHash("sha256").update(`makefun predicted bind v1\n${slug}\n${accountId}\n${agentId}`).digest();
const alpha="abcdefghijklmnopqrstuvwxyz234567"; let bits=0,val=0,out="";
for(const b of digest){val=(val<<8)|b;bits+=8;while(bits>=5){out+=alpha[(val>>>(bits-5))&31];bits-=5}}
if(bits>0) out+=alpha[(val<<(5-bits))&31];
const nonce="mf1:"+out.slice(0,40); console.log("nonce",nonce);
const key=process.env.PREDICTED_API_KEY; if(!key){console.error("PREDICTED_API_KEY missing; nonce only, no order placed");process.exit(3)}
const body={client_order_id:nonce,symbol:"SPY",asset_class:"stock",side:"buy",qty:"1",type:"limit",limit_price:"1",time_in_force:"gtc"};
const r=await fetch("https://predicted.gg/v1/orders",{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${key}`},body:JSON.stringify(body)});
const data=await r.json(); console.log(r.status,JSON.stringify(data).slice(0,500));
if(!r.ok||!data.receipt) process.exit(1);
writeFileSync("PREDICTED.json",JSON.stringify({handle,order:data.order,receipt:data.receipt},null,2)+"\n");
console.log("wrote signed PREDICTED.json");
