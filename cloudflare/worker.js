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

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const head = request.method === "HEAD";
    const fail = (status, msg, extra = {}) => new Response(head ? null : msg, {
      status, headers: { "Content-Type":"text/plain; charset=utf-8", "Cache-Control":"no-store", ...extra }
    });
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
