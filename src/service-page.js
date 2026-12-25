import { products, business } from "./catalog.js";
import { services } from "./services.js";
import { head, servicePath } from "./seo.js";

export function renderService(p, release) {
  const s = services[p.id];
  const price = "$" + p.price.toLocaleString("es-CL") + " CLP";
  const label = business.endpoint ? "Solicitar cotización" : "Preparar cotización";
  const primary = `<a class="btn" href="../#cotizar-${p.id}">${label}</a>`;
  const chat = business.whatsapp
    ? `<a class="link" href="https://wa.me/${business.whatsapp}?text=${encodeURIComponent("Hola, vi la página de PuntoVisible y quiero cotizar este servicio: " + p.name + ".")}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>` : "";
  return `<!DOCTYPE html>
<html lang="es-CL">${head(release, p)}
<body class="detail" id="inicio">
<a class="skip" href="#contenido">Saltar al contenido</a>
<header><div class="wrap bar">
<a class="logo" href="../"><img alt="PuntoVisible" src="../PV-Logo-Transparente-ajustado.svg" width="1914" height="254"></a>
<a class="link" href="../#soluciones">Ver soluciones</a>
</div></header>
<main id="contenido" class="wrap">
<nav class="crumb" aria-label="Ruta de navegación"><a href="../">PuntoVisible</a><span aria-hidden="true">/</span><span aria-current="page">${s.label}</span></nav>
<section class="offer" aria-labelledby="nombre">
<div>
<p class="label">${p.group}</p>
<h1 id="nombre">${s.heading}<i>.</i></h1>
<p class="pitch">${s.intro}</p>
<p class="price">${p.prefix || ""} <strong>${price}</strong></p>
<p class="cost-note">${s.note}</p>
<div class="actions">${primary}${chat}</div>
</div>
<figure><img fetchpriority="high" src="../${p.id}680.webp" srcset="../${p.id}440.webp 440w, ../${p.id}680.webp 680w, ../${p.id}1200.webp 1200w" sizes="(max-width:760px) 90vw, (min-width:1450px) 590px, 42vw" width="${p.crop[2]}" height="${p.crop[3]}" alt="${p.alt}">
<figcaption>${["whatsapp", "resenas"].includes(p.id) ? "Imagen ilustrativa. El QR de ejemplo no funciona." : "Ejemplo de presentación."} <a class="sheet-link" href="../fichas/${p.sheet}.webp">Ver ficha</a></figcaption></figure>
</section>
<section class="scope">
<div><h2>Qué incluye</h2><ul>${[...p.includes, ...(s.extra || [])].map(x => `<li>${x}</li>`).join("")}</ul></div>
<div><h2>${s.question}</h2><p>${s.answer}</p></div>
</section>
<section class="advice"><h2>Antes de cotizar</h2>
<div>${s.tips.map(([title, copy]) => `<article><h3>${title}</h3><p>${copy}</p></article>`).join("")}</div></section>
</main>
<footer class="night"><div class="wrap">
<nav aria-label="Soluciones relacionadas">${s.related.map(id => `<a href="../${servicePath(products.find(item => item.id === id))}">${services[id].label} ↗</a>`).join("")}</nav>
<a href="../#packs">Comparar packs ↗</a></div></footer>
</body></html>`;
}
