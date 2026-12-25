// Public catalog on .cl, noindex preview on the original Pages host.
const origin = "https://alonsogm23.github.io/Punto-visible-/";
const site = "puntovisible.cl";
const pages = new Set([
  "/", "/placa-qr-whatsapp/", "/placa-qr-resenas-google/",
  "/perfil-de-negocio-google/", "/diseno-web-pymes/",
]);
const preview = '<meta name="robots" content="noindex" data-pv-preview>';
const indexTag = '<meta name="robots" content="index, follow, max-image-preview:large">';
const shortCache = "public, max-age=60, must-revalidate";
const robots = "User-agent: *\nAllow: /\nSitemap: https://" + site + "/sitemap.xml\n";


// Only the public .cl site may submit. QUOTE_TO is a Worker secret and the
// email binding is restricted to that one verified recipient in Cloudflare.
const sender = "contacto@puntovisible.cl";
const services = new Set([
  "Placa exterior para WhatsApp", "Placa de reseñas en Google",
  "Perfil de Negocio en Google", "Desarrollo de página web",
  "Pack de dos placas", "Pack Digital + Señalética",
  "Configuración de WhatsApp Business", "Optimización de perfiles existentes en Google",
  "Catálogos digitales", "Placas QR personalizadas", "Placas para Instagram",
  "Soluciones de comunicación visual", "Necesito orientación",
]);
const fields = ["Nombre de contacto", "Nombre del negocio", "WhatsApp o correo electrónico", "Información adicional"];
const emailPattern = /^[a-zA-Z0-9_%+'-]+(?:\.[a-zA-Z0-9_%+'-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;
const maxBytes = 16384;
async function parseRequest(req) {
  const reader = req.body?.getReader();
  if (!reader) return null;
  let length = 0;
  const bytes = new Uint8Array(maxBytes);
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    if (length + value.byteLength > maxBytes) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, length);
    length += value.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,length)));
}
async function submitQuote(request, env) {
  const reply = (status, data = {ok:false}) => Response.json(data, {
    status, headers:{"Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
      ...(status === 429 ? {"Retry-After":"60"} : {})}
  });
  if (request.headers.get("Origin") !== "https://" + site) return reply(403);
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") return reply(415);
  if (Number(request.headers.get("Content-Length")) > maxBytes) return reply(413);
  let data;
  try { data = await parseRequest(request); } catch { return reply(400); }
  if (!data || typeof data !== "object" || Array.isArray(data) || data.website ||
      !Object.keys(data).every(k => fields.includes(k) || k === "servicios" || k === "website")) return reply(400);
  const items = data.servicios;
  if (!Array.isArray(items) || !items.length || items.length > services.size ||
      items.some(t=>!services.has(t)) || new Set(items).size !== items.length) return reply(422);
  const values = fields.map(k => data[k] ?? "");
  if (values.some((v,i)=> typeof v !== "string" || v.length > [120,120,254,2000][i] ||
    /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v) || (i !== 3 && /[\r\n]/.test(v)))) return reply(422);
  const [name, company, contact, note] = values.map(v=>v.trim());
  const isEmail = emailPattern.test(contact);
  const isPhone = /^\+?[0-9 ()-]+$/.test(contact) && /^\d{8,15}$/.test(contact.replace(/\D/g,""));
  if (!name || !(isEmail || isPhone)) return reply(422);
  const code = "PV-" + crypto.randomUUID().slice(0,8).toUpperCase();
  const lines = [
    "Solicitud de cotización " + code,
    "Nombre: " + name,
    company && "Negocio: " + company,
    (isEmail ? "Correo: " : "WhatsApp: ") + contact,
    "Servicios solicitados", ...items.map(s=>"• " + s),
    note && "Información adicional\n" + note,
    "Enviada desde puntovisible.cl",
  ].filter(Boolean);
  const text = lines.join("\n\n");
  const escaped = text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  try {
    if (!env?.QUOTE_TO || !env?.QUOTES || !env?.QUOTE_LIMIT) return reply(503);
    const limit = await env.QUOTE_LIMIT.limit({key:request.headers.get("CF-Connecting-IP") || "unknown"});
    if (!limit.success) return reply(429);
    const sent = await env.QUOTES.send({
      from:{email:sender,name:"PuntoVisible"}, to:env.QUOTE_TO,
      subject:"Nueva cotización · " + items[0] + " · " + code,
      text, html:'<div style="font:16px/1.5 sans-serif;color:#17212b">' + escaped.replace(/\r\n?|\n/g,"<br>") + '</div>',
      ...(isEmail ? {replyTo:contact} : {}),
    });
    if (!sent?.messageId) return reply(503);
    return reply(200,{ok:true,code});
  } catch {
    // Do not log addresses, message content or service errors containing PII.
    console.error("quote_delivery_failed");
    return reply(503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const head = request.method === "HEAD";
    const fail = (status, msg, extra = {}) => new Response(head ? null : msg, {
      status, headers: { "Content-Type":"text/plain; charset=utf-8", "Cache-Control":"no-store", ...extra }
    });
    if (url.pathname === "/api/cotizaciones") {
      if (request.method !== "POST") return fail(405,"Método no permitido.",{Allow:"POST"});
      if (url.origin !== "https://" + site || url.search) return fail(403,"Origen no permitido.");
      return submitQuote(request, env);
    }
    if (!head && request.method !== "GET") return fail(405,"Método no permitido.",{Allow:"GET, HEAD"});
    const missing = () => fail(404,"Página no encontrada.");
    if (url.hostname !== site && url.hostname !== "www." + site) return missing();
    // Only pass static paths within this project. Never forward cookies, user queries or credentials.
    let path = url.pathname;
    if (!/^\/[a-zA-Z0-9._/-]*$/.test(path) || path.includes("//") || path.split("/").some(part=>part.startsWith("."))) {
      return missing();
    }
    const clean = path.replace(/\/index\.html$/, "/");
    if (pages.has(clean)) path = clean;
    if (pages.has(path + "/")) path += "/";
    if (url.hostname !== site || url.protocol !== "https:" || url.pathname !== path) {
      return Response.redirect("https://" + site + path + url.search, 308);
    }
    if (path === "/robots.txt") return new Response(head ? null : robots, {
      headers: {"Content-Type":"text/plain; charset=utf-8","Cache-Control":shortCache}
    });
    const page = pages.has(path);
    const sitemap = path === "/sitemap.xml";
    const headers = new Headers();
    if (!page && !sitemap) {
      for (const key of ["if-none-match","if-modified-since","range","if-range"]) {
        if (request.headers.has(key)) headers.set(key,request.headers.get(key));
      }
    }
    const unavailable = () => fail(503,"PuntoVisible no está disponible por el momento. Vuelve a intentarlo en unos minutos.",{"Retry-After":"120"});
    try {
      const result = await fetch(origin+path.slice(1),{method:request.method,headers,redirect:"manual"});
      if (result.status===404) return missing();
      if (result.status===416) return fail(416,"Rango no disponible.");
      if (!result.ok && result.status!==304) return unavailable();
      const out = new Headers(result.headers);
      for (const key of ["set-cookie","access-control-allow-origin","x-github-request-id","link"]) out.delete(key);
      out.set("X-Content-Type-Options","nosniff");
      out.set("Referrer-Policy","strict-origin-when-cross-origin");
      let body = head ? null : result.body;
      if (page) {
        if (!out.get("Content-Type")?.includes("text/html")) return unavailable();
        if (!head) {
          const html = await result.text();
          // Never strip other robots directives or expose a mismatched canonical.
          body = html.includes('<link rel="canonical" href="https://' + site + path + '">')
            ? html.replace(preview, indexTag) : html;
        }
        for (const key of ["content-length","content-encoding","etag","last-modified","accept-ranges"]) out.delete(key);
      }
      if (page || sitemap) {
        out.delete("x-robots-tag");
        out.set("Cache-Control",shortCache);
      }
      if (sitemap) out.set("Content-Type","application/xml; charset=utf-8");
      return new Response(body, { status: result.status, headers: out });
    } catch {
      console.error(JSON.stringify({event:"pages_fetch_failed"}));
      return unavailable();
    }
  }
};
