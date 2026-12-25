import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../cloudflare/worker.js";
import { business, products, packs, extras, guidance } from "../src/catalog.js";

const page = await readFile("dist/index.html","utf8");
assert.ok(page.includes('data-endpoint="' + business.endpoint + '"'));
assert.ok(page.includes('mailto:' + business.email));
assert.ok(page.includes("Enviar solicitud"));
const queue = [];
const env = {
  QUOTES:{send:async m=>{ queue.push(m); return {messageId:"fake-id"}; }},
  QUOTE_TO:"test@example.org",
  QUOTE_LIMIT:{limit:async()=>({success:true})},
};
const input = {
  "Nombre de contacto":"Prueba",
  "Nombre del negocio":"Prueba de integración",
  "WhatsApp o correo electrónico":"prueba+web@example.org",
  "Información adicional":"Región de Valparaíso\n<em>texto</em>",
  servicios:[...products,...packs,...extras,guidance].map(p=>p.name),
  website:"",
};
function test(patch={},headers={},bindings=env,url=business.endpoint) {
  return worker.fetch(new Request(url, {
    method:"POST", headers:{"Content-Type":"application/json",Origin:business.origin,...headers},
    body:JSON.stringify({...input,...patch}),
  }),bindings);
}
const response = await test();
assert.equal(response.status,200);
const result = await response.json();
assert.ok(result.ok);
assert.match(result.code,/^PV-[A-F0-9]{8}$/);
assert.ok(queue[0].subject.includes(result.code));
assert.equal(queue[0].from.email,business.email);
assert.equal(queue[0].to,env.QUOTE_TO);
assert.equal(queue[0].replyTo,input["WhatsApp o correo electrónico"]);
assert.ok(input.servicios.every(s=>queue[0].text.includes(s)));
assert.ok(queue[0].html.includes("&lt;em&gt;"));
assert.equal((await test({"WhatsApp o correo electrónico":"+56 9 0000 0000"})).status,200);
assert.ok(!queue[1].replyTo);
for (const patch of [
  {"Nombre de contacto":" "}, {"WhatsApp o correo electrónico":"a@b"},
  {"WhatsApp o correo electrónico":"customer@example.org\r\nBcc: other@example.org"},
  {"Información adicional":"x".repeat(2001)}, {servicios:[]}, {servicios:["Otro"]},
  {website:"spam"}, {to:"other@example.org"}, {servicios:[null]},
]) assert.ok([400,422].includes((await test(patch)).status));
assert.equal((await test({}, {Origin:"https://other.example"})).status,403);
assert.equal((await test({}, {"Content-Type":"text/plain"})).status,415);
assert.equal((await test({}, {}, {})).status,503);
assert.equal((await test({}, {}, {...env, QUOTES:{send:async()=>({})}})).status,503);
assert.equal((await test({}, {}, {...env, QUOTE_LIMIT:{limit:async()=>({success:false})}})).status,429);
assert.equal((await worker.fetch(new Request(business.endpoint),env)).status,405);
assert.equal(queue.length,2);
console.log("OK · solicitudes válidas, privacidad del destino, errores y límites");
