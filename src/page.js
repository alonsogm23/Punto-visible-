import { head, servicePath } from "./seo.js";
import { services } from "./services.js";
import {
  business as biz,
  products,
  packs,
  extras,
  gallery,
  guidance,
} from "./catalog.js";
const paths = {
  arrow: "M5 19 19 5M5 5h14v14",
  down: "M12 3v18m-8-8 8 8 8-8",
  right: "M3 12h18m-8-8 8 8-8 8",
  left: "M21 12H3m8-8-8 8 8 8",
  plus: "M4 12h16M12 4v16",
  chevron: "M5 9l7 7 7-7",
  menu: "M2 7h20M2 17h20",
  qr: "M2 2h7v7H2zM15 2h7v7h-7zM2 15h7v7H2zM15 15h2v2h-2zM21 14v3m-6 4h3m4 0h-.3M5.5 5.5h.1m13 0h.1m-13 13h.1",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  web: "M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2ZM2 9h20M6 6h.1M9 6h.1M12 6h.1",
  box: "M12 1 22 6.5v11L12 23 2 17.5v-11ZM2 6.5 12 12 22 6.5M12 12v11M7 4l10 5.5v4",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const arrow = icon("arrow");
const money = (n) => "$" + n.toLocaleString("es-CL");
const startingPrice = Math.min(...products.map((p) => p.price));
const price = (p) =>
  `<div class="price">${p.prefix || ""} <strong>${money(p.price)}</strong> CLP</div>`;
const quote = (p, label = biz.endpoint ? "Solicitar cotización" : "Preparar cotización") =>
  `<a class="btn" aria-label="${label === p.name ? label : label + " de " + p.name}" href="#cotizar" data-select="${p.id}">${label} ${arrow}</a>`;
const photo = (p, hero = false) =>
  `<img ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} src="${p.id}1200.webp" srcset="${p.id}440.webp 440w, ${p.id}680.webp 680w, ${p.id}1200.webp 1200w" sizes="(max-width:760px) 90vw, (min-width:1700px) 760px, 46vw" width="${p.crop[2]}" height="${p.crop[3]}" alt="${p.alt}">`;
const scene = (key, alt) =>
  `<picture><source media="(max-width:640px)" srcset="movil/${key}.webp"><img loading="lazy" src="escenas/${key}.webp" alt="${alt}"></picture>`;
const controls = (label) =>
  ["left", "right"]
    .map(
      (dir, i) =>
        `<button class="circle" data-move="${i ? 1 : -1}" aria-label="${label} ${i ? "siguiente" : "anterior"}">${icon(dir)}</button>`,
    )
    .join("");
const logo = (inverse = false) =>
  `<a href="#inicio" class="logo"><img alt="PuntoVisible" src="PV-Logo-${inverse ? "Inverso-t" : "T"}ransparente-ajustado.svg"></a>`;
const categories = [
  ["whatsapp", "qr", "Señalética QR"],
  ["google", "pin", "Presencia en Google"],
  ["web", "web", "Desarrollo web"],
  ["packs", "box", "Packs comerciales"],
];
const demo = "Ejemplo visual · QR no funcional.";
const costs =
  "El despacho no está incluido en los precios de las placas; se cotiza aparte según tu comuna. El dominio y el alojamiento web se confirman por separado.";
const slides = [
  [
    packs[1],
    photo(packs[1], true),
    [
      [0, 89, 29],
      [3, 7, 44],
      [2, 43, 76],
      [1, 90, 66],
    ],
  ],
  [
    packs[0],
    scene("portada", packs[0].alt),
    [
      [0, 80, 37],
      [1, 37, 62],
    ],
  ],
  [
    products[3],
    scene("web", "Sitio de un estudio de yoga en un computador"),
    [[3, 68, 45]],
  ],
];
const steps = [
  [
    "Cuéntanos qué necesitas",
    "Selecciona una solución o contáctanos para recibir orientación.",
  ],
  [
    "Personalizamos tu propuesta",
    "Diseñamos la solución con tu marca y revisamos contigo el resultado.",
  ],
  [
    "Recibe tu solución",
    "Fabricamos o desarrollamos lo aprobado y coordinamos la entrega.",
  ],
];

const faqs = [
  [
    "¿Qué necesito para personalizar una placa?",
    "Tu logo, los colores de tu marca y el enlace que quieres abrir con el QR. Te mostramos el diseño y solo fabricamos la placa cuando lo apruebas.",
  ],
  [
    "¿Puedo cotizar si ya tengo un perfil en Google?",
    "Sí. Elige la optimización de tu perfil actual. La tarifa de creación corresponde a perfiles nuevos.",
  ],
  [
    "¿Mi negocio aparecerá primero en Google?",
    "Google determina el orden de los resultados. Te ayudamos a mostrar información clara y actualizada, sin garantizar posiciones.",
  ],
  [
    "¿Los precios incluyen el despacho?",
    "No. El despacho de las placas se cotiza por separado según tu comuna. Si contratas una página web, el dominio y el alojamiento también se cotizan aparte.",
  ],
  [
    "¿Cuándo recibiré mi pedido?",
    "Acordamos el plazo contigo en la propuesta, según el trabajo que elijas y el lugar de entrega.",
  ],
];

function details(p) {
  const validSheet =
    p.id !== "integral" || biz.integralPrice === biz.integralSheetPrice;
  return `<ul>${p.includes.map((x) => `<li>${x}</li>`).join("")}</ul>
  <div class="actions">${quote(p)}${validSheet ? `<button class="link" data-sheet="${p.sheet}" aria-label="Ver ficha de ${p.name}">Ver ficha ${icon("expand")}</button>` : ""}</div>`;
}

function pack(p) {
  const total = p.parts.reduce((sum, item) => sum + item.price, 0);
  return `<article id="${p.id}">
    <div class="pack-photo">${photo(p)}${p.id === "integral" ? "<b>La solución más completa</b>" : ""}</div>
    <h3>${p.name}</h3>
    ${price(p)}
    <p>Por separado${p.prefix ? " desde" : ""} ${money(total)} <strong>Ahorra ${money(total - p.price)}${p.prefix ? "*" : ""}</strong></p>
    ${details(p)}
  </article>`;
}

function example({ image, business, caption, service, caseUrl }) {
  const destination = caseUrl
    ? `href="${caseUrl}"`
    : `href="#cotizar" data-select="${service}"`;
  return `<a ${destination}>
    ${scene(image, "")}
    <div><strong>${business}</strong>${caption}
    <span>${caseUrl ? "Ver caso" : "Cotizar"} ${arrow}</span></div>
  </a>`;
}

const chatUrl = biz.whatsapp && "https://wa.me/" + biz.whatsapp + "?text=" +
  encodeURIComponent("Hola, vi la página de PuntoVisible y me gustaría cotizar para mi negocio.");
const contacts = [
  [chatUrl, "WhatsApp"],
  [biz.email && `mailto:${biz.email}`, biz.email],
  [biz.instagram, "Instagram"],
  [biz.privacyUrl, "Política de privacidad"],
  [biz.termsUrl, "Condiciones comerciales"],
].filter(([url]) => url);

function serviceOption(p) {
  return `<label><input type="checkbox" name="servicios" value="${p.name}" id="pick-${p.id}">${p.name}</label>`;
}

function inquiry() {
  return `<form data-endpoint="${biz.endpoint}" method="post">
    <fieldset><legend>¿Qué te interesa?</legend>
      <details class="picker">
        <summary aria-describedby="selection-error">Elige uno o más servicios ${icon("chevron")}</summary>
        <div class="choices" role="group" aria-label="Servicios y orientación">
          ${serviceOption(guidance)}
          ${[products, packs, extras].map((items) => `<div>${items.map(serviceOption).join("")}</div>`).join("")}
        </div>
        <div class="picker-end"><span class="count"></span><button type="button" class="link done">Listo</button></div>
      </details>
      <div class="selected" aria-live="polite"></div>
      <p id="selection-error" class="selection-error" role="alert"></p>
    </fieldset>
    <div class="fields">
      <label>Nombre de contacto<input name="Nombre de contacto" required autocomplete="name" maxlength="120"></label>
      <label>Nombre del negocio <span>(opcional)</span><input name="Nombre del negocio" autocomplete="organization" maxlength="120"></label>
      <label>WhatsApp o correo electrónico<input id="contact" name="WhatsApp o correo electrónico" required autocapitalize="off" spellcheck="false" maxlength="254"></label>
      <label>Información adicional <span>(opcional)</span><textarea name="Información adicional" rows="3" maxlength="2000"></textarea></label>
    </div>
    <label hidden aria-hidden="true">Deja este campo vacío<input name="website" type="text" autocomplete="off" tabindex="-1"></label>
    <p class="form-notice">${biz.endpoint ? 'Usaremos tus datos para responder esta solicitud y preparar tu cotización.' : ''}</p>
    <button class="btn" type="submit" disabled>${biz.endpoint ? "Enviar solicitud" : "Descargar solicitud"} ${icon(biz.endpoint ? "arrow" : "down")}</button>
    <p role="status"></p>
  </form>`;
}

export function render(release) {
  return `<!DOCTYPE html>
<html lang="es-CL">${head(release)}
<body id="inicio"><div class="progress" aria-hidden="true"></div>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header><div class="wrap bar">${logo()}
<nav id="nav" aria-label="Principal">
<div class="drop"><button aria-expanded="false" aria-controls="options">Soluciones ${icon("chevron")}</button>
<div id="options" hidden>${categories
    .slice(0, 3)
    .map(([id, , name]) => `<a href="#${id}">${name}</a>`)
    .join("")}<a href="#extras">Más servicios</a></div></div>
<a href="#packs">Packs</a><a href="#proceso">Cómo funciona</a><a href="#faq">Preguntas frecuentes</a>
</nav>
${chatUrl ? `<a class="btn dark" href="${chatUrl}" aria-label="Contactar a PuntoVisible por WhatsApp" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>` : `<a class="btn dark" href="#cotizar">Cotizar ahora ${arrow}</a>`}
<button id="menu" aria-label="Menú" aria-controls="nav" aria-expanded="false">${icon("menu")}</button>
</div></header>
<main id="contenido">
<section class="hero wrap" aria-label="Portada">
<div class="intro">
<p class="label">Señalética y soluciones digitales</p>
<h1><span>Haz visible</span> <span>tu negocio<i>.</i></span></h1>
<p class="lead">Diseñamos placas QR y páginas web para pymes en Chile. Ayuda a tus clientes a encontrarte en Google, escribirte por WhatsApp y dejar una reseña.</p>
<p class="starting">Soluciones personalizadas desde <strong>${money(startingPrice)} CLP</strong></p>
<div class="actions"><a class="btn" href="#cotizar">${biz.endpoint ? "Solicitar cotización" : "Preparar cotización"} ${arrow}</a>
<a class="link" href="#soluciones">Ver soluciones ${icon("down")}</a></div>
</div>
<div class="showcase" role="region" aria-label="Ejemplos interactivos de soluciones">
${slides
  .map(
    ([item, img, spots], i) => `<div class="slide" ${i ? "hidden" : ""}>${img}
${spots.map(([index, x, y]) => `<a href="#${products[index].id}" style="left:${x}%;top:${y}%" class="spot ${x > 50 ? "reverse" : ""}" aria-label="Explorar ${products[index].name}">${icon("plus")}<span>${products[index].name}</span></a>`).join("")}</div>`,
  )
  .join("")}
<div class="caption"><div aria-live="polite">${slides.map(([item], i) => `<a href="#${item.id}" ${i ? "hidden" : ""}>${item.name}</a>`).join("")}<small>Ejemplo visual · QR no funcional</small></div>${controls("Ejemplo")}</div>
</div>
</section>
<nav class="strip" aria-label="Categorías"><div class="wrap">${categories.map(([id, key, name]) => `<a href="#${id}">${icon(key)}${name}${arrow}</a>`).join("")}</div></nav>
<section class="wrap block" id="soluciones">
<div class="split reveal"><div><p class="label">Soluciones</p><h2>De la calle<br> a la pantalla<i>.</i></h2></div><p>Placas QR, presencia en Google y páginas web en un solo lugar. Compara los precios y elige qué necesita tu negocio.</p></div>
<div class="catalog">
<figure class="overview" hidden>${scene("portada", packs[0].alt)}<figcaption>${demo}</figcaption></figure>
${products
  .map(
    (p, i) => `<article id="${p.id}" class="product ${i === 0 ? "active" : ""}">
<h3><button aria-expanded="${i === 0}" aria-controls="panel-${p.id}"><span>${p.name}</span><span class="row-price">${p.prefix ? `<small>${p.prefix}</small>` : ""}${money(p.price)}</span>${icon("plus")}</button></h3>
<div id="panel-${p.id}" ${i ? "hidden" : ""}>
<figure>${photo(p)}<figcaption>${demo}</figcaption></figure>
<p class="label">${p.group}</p><p>${p.text}</p>
<a class="detail-link" href="${servicePath(p)}" aria-label="Ver detalles de ${p.name}">Ver detalles ${arrow}</a>
${details(p)}
</div></article>`,
  )
  .join("")}</div>
<p class="note">Valores en pesos chilenos (CLP). ${costs}</p></section>
<section class="night block" id="packs"><div class="wrap">
<p class="label">Packs comerciales</p><h2 class="reveal">Mejor en conjunto<i>.</i></h2>
<div class="packs">${packs.map(pack).join("")}</div>
<p class="note">* Ahorro de referencia para el alcance inicial.${biz.integralApproved ? "" : " Precio del pack integral sujeto a aprobación comercial."} ${costs} Las imágenes son ilustrativas y los QR no funcionan.</p>
</div></section>
<section class="block" id="ejemplos">
<div class="wrap"><p class="label">Personalización</p><div class="gallerybar"><h2 class="reveal">Así se vería tu marca<i>.</i></h2><div class="gallery-controls">${controls("Diseño")}</div></div></div>
<div class="rail" tabindex="0" aria-label="Ejemplos de personalización" role="region">
${gallery.map(example).join("")}</div>
<div class="gallery-foot wrap"><p class="note">Ejemplos de personalización · QR ilustrativos</p><div class="track" aria-hidden="true"></div></div>
<div class="wrap split extras" id="extras"><div><p class="label">Más servicios</p><h2>Otras formas de conectar<i>.</i></h2></div>
<div>${extras.map((p) => `<a href="#cotizar" data-select="${p.id}">${p.name}<span>${biz.endpoint ? "Solicitar cotización" : "Preparar cotización"} ${arrow}</span></a>`).join("")}</div></div>
</section>
<section class="process night block" id="proceso"><div class="wrap">
<p class="label">Cómo funciona</p>
<div class="process-title"><h2>De la idea a tu negocio<i>.</i></h2>${quote(guidance, "Necesito orientación")}</div>
<ol>${steps.map(([t, d], i) => `<li class="reveal"><b>0${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>
</div></section>
<section class="wrap block split" id="faq"><div><p class="label">Preguntas frecuentes</p><h2>Antes de<br> empezar<i>.</i></h2></div>
<div>${faqs.map(([q, a]) => `<details><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="night block" id="cotizar"><div class="wrap split">
<div><p class="label">Contacto y cotización</p><h2>Hablemos de tu negocio<i>.</i></h2>
<p>Cuéntanos qué necesitas. Trabajamos contigo para adaptar la solución a tu marca y revisamos el diseño antes de producir.</p>
${biz.email ? `<p class="trial"><strong>¿Prefieres escribirnos?</strong><a class="contact-email" href="mailto:${biz.email}">${biz.email}</a></p>` : ""}
${biz.endpoint ? "" : '<p class="trial"><strong>Solicitud descargable</strong> Puedes preparar tu solicitud y guardarla en tu dispositivo. El formulario todavía no envía datos a PuntoVisible.</p>'}
${biz.whatsapp ? `<a class="link whatsapp" href="${chatUrl}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp ${arrow}</a>` : ""}
</div>
${inquiry()}</div></section>
</main>
<footer class="night">
<nav class="wrap service-links" aria-label="Productos y servicios">${products.map(p => `<a href="${servicePath(p)}">${services[p.id].label} ${arrow}</a>`).join("")}</nav>
<div class="wrap">${logo(true)}<span>© PuntoVisible · Chile</span>
${contacts.length ? `<nav aria-label="Contacto y condiciones">${contacts.map(([url, label]) => `<a href="${url}">${label}</a>`).join("")}</nav>` : ""}
<a href="#inicio">Volver arriba ${icon("down")}</a></div></footer>
<dialog aria-label="Ficha comercial"><div><a target="_blank" rel="noopener">Ampliar ficha ${arrow}</a><button aria-label="Cerrar ficha" class="circle">${icon("plus")}</button></div><img alt=""></dialog>
</body></html>`;
}
