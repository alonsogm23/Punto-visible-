// Run after npm run build. Simulate the Pages origin using the actual output.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import worker from "../cloudflare/worker.js";
import { business, products } from "../src/catalog.js";
import { serviceUrl, previewTag } from "../src/seo.js";

const base = business.origin;
const expected = [base + "/", ...products.map(serviceUrl)];
const request = (url, opts) => worker.fetch(new Request(url,opts));
const origin = "https://alonsogm23.github.io/Punto-visible-/";
const originalFetch = globalThis.fetch;
globalThis.fetch = async (target, options) => {
  assert.ok(target.startsWith(origin) && !target.includes("?"));
  assert.equal(options.headers.has("cookie"), false);
  assert.equal(options.headers.has("authorization"), false);
  const path = target.slice(origin.length);
  const html = path.endsWith("/") || !path;
  const file = "dist/" + path + (html ? "index.html" : "");
  const body = await readFile(file).catch(() => null);
  if (!body) return new Response(null, {status:404});
  return new Response(options.method === "HEAD" ? null : body, {
    headers: {"Content-Type":html ? "text/html" : "application/octet-stream", etag:"preview", "Set-Cookie":"preview=1"}
  });
};
try {
  const robots = await (await request(base + "/robots.txt")).text();
  assert.equal(robots, "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n");
  const map = await request(base + "/sitemap.xml");
  assert.match(map.headers.get("content-type"), /application\/xml/);
  const urls = [...(await map.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(urls,expected);
  const titles = new Set(), descriptions = new Set();
  for (const [i,url] of urls.entries()) {
    const path = new URL(url).pathname;
    const source = await readFile("dist" + path + "index.html","utf8");
    assert.ok(source.includes(previewTag));
    const r = await request(url + "?utm_source=test", { headers:{cookie:"test=1",authorization:"test"} });
    assert.equal(r.status,200);
    for (const k of ["etag","set-cookie","x-robots-tag"]) assert.equal(r.headers.has(k),false);
    const html = await r.text();
    assert.doesNotMatch(html,/noindex|nofollow/);
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    assert.equal(html.match(/<h1\b/g).length,1);
    titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
    descriptions.add(html.match(/name="description" content="(.+?)"/)[1]);
    const graph = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])["@graph"];
    assert.equal(graph[2].url,url);
    const chats = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m=>new URL(m[1]));
    if (business.whatsapp) {
      assert.ok(chats.length >= (i ? 1 : 3));
      assert.ok(chats.every(link=>link.pathname === "/" + business.whatsapp && link.searchParams.get("text")));
      if (i) assert.ok(chats[0].searchParams.get("text").includes(products[i-1].name));
    }
    if (i) {
      const p = products[i-1];
      assert.equal(graph[3].offers.price ?? graph[3].offers.priceSpecification.minPrice,p.price);
      assert.equal(graph[3].offers.priceCurrency,"CLP");
      assert.ok(html.includes('href="../#cotizar-' + p.id + '"'));
      assert.equal((await request(url.slice(0,-1))).headers.get("location"),url);
    }
    const head = await request(url,{method:"HEAD"});
    assert.equal(head.status,200);
    assert.equal(await head.text(),"");
    const moved = await request("http://www.puntovisible.cl" + path + "index.html?src=a");
    assert.equal(moved.status,308);
    assert.equal(moved.headers.get("location"),url + "?src=a");
    console.log("OK",url);
  }
  assert.equal(titles.size,urls.length);
  assert.equal(descriptions.size,urls.length);
  assert.equal((await request(base+"/missing/")).status,404);
  assert.equal((await request(base+"/.git/config")).status,404);
  assert.equal((await request(base+"/",{method:"POST"})).status,405);
  assert.equal((await request(base+"/style.css")).headers.get("etag"),"preview");
} finally {
  globalThis.fetch = originalFetch;
}
