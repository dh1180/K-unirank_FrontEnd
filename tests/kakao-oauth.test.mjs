import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import * as site from "../src/lib/site-policy.mjs";
import * as returns from "../src/lib/member-return.mjs";
const require = createRequire(import.meta.url);
const { NextRequest } = require("next/server");
function fixture() {
  const exports = {}, calls = [];
  const env = {KAKAO_FRONTEND_ENABLED:"true",MEMBER_FRONTEND_ENABLED:"true",MEMBER_API_INTERNAL_URL:"http://private-api",MEMBER_FRONTEND_TOKEN:"a-private-service-token-longer-than-thirty-two-characters"};
  let fail = false;
  const code = ts.transpileModule(readFileSync(new URL("../src/lib/kakao-oauth.ts", import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(code,{exports,process:{env},URL,AbortSignal,require:name=>name==="server-only"?{}:name==="@/lib/site-policy.mjs"?site:name==="@/lib/member-return.mjs"?returns:require(name),fetch:async(url,options)=>{
    calls.push({url,options});
    if(fail)return new Response("{}",{status:400});
    return String(url).endsWith("/start") ? Response.json({authorizationUrl:"https://kauth.kakao.com/oauth/authorize?redirect_uri=https%3A%2F%2Fk-unirank.com%2Flogin%2Foauth2%2Fcode%2Fkakao&state="+"s".repeat(43),browserToken:"b".repeat(43)})
      : Response.json({next:"https://attacker.test/"},{headers:{"Set-Cookie":"kunirank_member=signed.token; Path=/; Secure; HttpOnly; SameSite=Lax"}});
  }});
  const request=(path,headers={})=>new NextRequest("https://k-unirank.com"+path,{headers:{host:"k-unirank.com",...headers}});
  return {exports,calls,env,request,fail:()=>{fail=true;}};
}
test("Kakao start binds an HttpOnly Lax browser cookie, exposes no private headers and blocks preview/cross-site starts",async()=>{
  const f=fixture();
  const result=await f.exports.startKakao(f.request("/oauth2/authorization/kakao/?next=//attacker.test"));
  assert.equal(result.status,303);assert.match(result.headers.get("location"),/^https:\/\/kauth\.kakao\.com\/oauth\/authorize/);
  assert.match(result.headers.get("set-cookie"),/__Host-kunirank_oauth=/);
  for (const attribute of ["HttpOnly", "Secure", "SameSite=lax"]) assert.ok(result.headers.get("set-cookie").includes(attribute));
  assert.equal(result.headers.get("cache-control"),"no-store");assert.equal(result.headers.get("referrer-policy"),"no-referrer");
  assert.equal(JSON.parse(f.calls[0].options.body).next,"/mypage/");
  assert.equal(f.calls[0].options.headers.Origin,"https://k-unirank.com");
  assert.equal(f.calls[0].options.headers.Cookie,undefined);
  assert.equal(result.headers.get("X-Member-Frontend-Token"),null);
  await f.exports.startKakao(f.request("/oauth2/authorization/kakao/",{"sec-fetch-site":"cross-site"}));
  await f.exports.startKakao(f.request("/oauth2/authorization/kakao/",{host:"preview.test"}));
  assert.equal(f.calls.length,1);
});
test("Kakao callback requires state and browser cookie, rejects duplicates, keeps codes off redirect URLs and forwards only member session",async()=>{
  const f=fixture(),state="s".repeat(43),code="provider-code";
  const path=`/login/oauth2/code/kakao?state=${state}&code=${code}`;
  const headers={cookie:"__Host-kunirank_oauth="+"b".repeat(43)+"; sessionid=do-not-forward"};
  const missing=await f.exports.completeKakao(f.request(path));assert.match(missing.headers.get("location"),/oauthError=expired/);assert.equal(f.calls.length,0);
  await f.exports.completeKakao(f.request(path+"&state="+state,headers));assert.equal(f.calls.length,0);
  const result=await f.exports.completeKakao(f.request(path,headers));
  assert.equal(result.headers.get("location"),"https://k-unirank.com/mypage/");
  assert.match(result.headers.get("set-cookie"),/kunirank_member=signed.token/);
  assert.match(result.headers.get("set-cookie"),/__Host-kunirank_oauth=;/);
  assert.equal(f.calls[0].options.headers.Cookie,undefined);
  assert.equal(JSON.parse(f.calls[0].options.body).code,code);
  f.fail();const error=await f.exports.completeKakao(f.request(path,headers));assert.match(error.headers.get("location"),/oauthError=expired/);assert.ok(!error.headers.get("location").includes(code));
});
