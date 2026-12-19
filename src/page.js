import { business as biz, products, packs, extras } from "./catalog.js";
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
const price = (p) =>
  `<div class="price">${p.prefix || ""} <strong>${money(p.price)}</strong> CLP</div>`;
const quote = (p, label = "Solicitar cotización") =>
  `<a class="btn" aria-label="${label} de ${p.name}" href="#cotizar" data-select="${p.id}">${label} ${arrow}</a>`;
const photo = (p, hero = false) =>
  `<img ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} src="${p.id}1200.webp" srcset="${p.id}680.webp 680w, ${p.id}1200.webp 1200w" sizes="(max-width:760px) 90vw, 46vw" alt="${p.alt}">`;
const scene = (key, alt, attrs = "") =>
  `<picture><source media="(max-width:640px)" srcset="movil/${key}.webp"><img loading="lazy" src="escenas/${key}.webp" alt="${alt}" ${attrs}></picture>`;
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
const demo = "Ejemplo visual · Los códigos QR son ilustrativos y no funcionan.";
const costs =
  "El despacho, el dominio y el alojamiento web se confirman por separado.";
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
const examples = [
  ["placa-instagram", "Florería", "Una placa para seguir tu Instagram", 4],
  ["placa-exterior", "Local comercial", "Tus servicios en la entrada", 3],
  ["catalogo", "Panadería", "Un catálogo para elegir antes de pedir", 2],
  [
    "placa-whatsapp",
    "Estudio de yoga",
    "Reservas por WhatsApp en recepción",
    3,
  ],
];
const steps = [
  [
    "Conocemos tu negocio",
    "Cuéntanos qué ofreces y cómo llegan hoy tus clientes.",
  ],
  [
    "Identificamos lo que necesitas",
    "Elegimos contigo dónde facilitar el contacto, desde la entrada hasta Google.",
  ],
  [
    "Preparamos tu propuesta",
    "Detallamos las soluciones, los valores y los costos adicionales que correspondan.",
  ],
  [
    "Apruebas el diseño",
    "Revisas cómo se verá tu marca y confirmas textos, colores y enlaces.",
  ],
  [
    "Fabricamos o desarrollamos",
    "Producimos tus placas o configuramos tu presencia digital y comprobamos los accesos.",
  ],
  [
    "Recibes tu solución",
    "Coordinamos la entrega de las placas o el acceso a tu servicio digital.",
  ],
];
const faqs = [
  [
    "¿Puedo usar mis propios colores y logotipo?",
    "Sí. Adaptamos el diseño a la identidad de tu negocio y lo revisamos contigo antes de producirlo.",
  ],
  [
    "¿Qué pasa si ya tengo un perfil en Google?",
    "Podemos revisar y optimizar tu perfil actual. Este servicio se cotiza por separado de la creación de un perfil nuevo.",
  ],
  [
    "¿Voy a aparecer primero en Google?",
    "No podemos garantizar posiciones. Configuramos la información del negocio y preparamos tu sitio para que Google pueda rastrearlo e indexarlo.",
  ],
  [
    "¿Qué costos se confirman aparte?",
    costs + " Los valores publicados están expresados en pesos chilenos.",
  ],
  [
    "¿Cuánto demora la entrega?",
    "Depende de los productos, el alcance del desarrollo y tu comuna. Acordamos el plazo contigo al preparar la propuesta.",
  ],
];
function details(p) {
  return `<ul>${p.includes.map((x) => `<li>${x}</li>`).join("")}</ul>
 ${price(p)}
 <div class="actions">${quote(p)}${p.id === "integral" && biz.integralPrice !== biz.integralSheetPrice ? "" : `<button class="link" data-sheet="${p.sheet}" aria-label="Ver ficha de ${p.name}">Ver ficha ${icon("expand")}</button>`}</div>`;
}
function pack(p) {
  const total = p.parts.reduce((sum, item) => sum + item.price, 0);
  return `<article id="${p.id}"><div class="pack-photo">${photo(p)}<b>Ahorra ${money(total - p.price)}${p.prefix ? "*" : ""}</b></div>
 <h3>${p.name}</h3>
 <p>Por separado${p.prefix ? " desde" : ""} <s>${money(total)}</s></p>
 ${details(p)}</article>`;
}
export function render(release) {
  const description =
    "Señalética personalizada, placas QR para WhatsApp y reseñas, Perfil de Negocio en Google y desarrollo web para negocios en Chile.";
  const title =
    "PuntoVisible | Placas QR, presencia en Google y diseño web en Chile";
  return `<!DOCTYPE html>
<html lang="es-CL"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
${release ? "" : '<meta name="robots" content="noindex">'}
<link rel="canonical" href="${biz.origin}/">
<meta property="og:type" content="website"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${biz.origin}/">
<meta property="og:image" content="${biz.origin}/social.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="favicon-180.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="fuentes/Manrope/Manrope_700Bold.woff2">
<link rel="stylesheet" href="fuentes/fuentes.css"><link rel="stylesheet" href="style.css">
<script defer src="app.js"></script>
</head>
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
<a class="btn dark" href="#cotizar">Cotizar ahora ${arrow}</a>
<button id="menu" aria-label="Menú" aria-controls="nav" aria-expanded="false">${icon("menu")}</button>
</div></header>
<main id="contenido">
<section class="hero wrap" aria-label="Portada">
<div class="intro">
<p class="label">Señalética y soluciones digitales</p>
<h1><span>Haz visible</span> <span>tu negocio<i>.</i></span></h1>
<p class="lead">Conectamos tu local con el mundo digital a través de placas QR, presencia en Google y páginas web a medida.</p>
<div class="actions"><a class="btn" href="#soluciones">Explorar soluciones ${icon("down")}</a>
<a class="link" href="#cotizar">Solicitar una propuesta ${arrow}</a></div>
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
<div class="split reveal"><div><p class="label">Soluciones</p><h2>De la calle<br> a la pantalla<i>.</i></h2></div><p>Que te encuentren en Google, te escriban desde la vereda o dejen una reseña al salir. Elige por dónde empezar.</p></div>
<div class="catalog">
<figure class="overview" hidden>${scene("portada", packs[0].alt)}<figcaption>${demo}</figcaption></figure>
${products
  .map(
    (p, i) => `<article id="${p.id}" class="product ${i === 0 ? "active" : ""}">
<h3><button aria-expanded="${i === 0}" aria-controls="panel-${p.id}"><small>0${i + 1}</small>${p.name}${icon("plus")}</button></h3>
<div id="panel-${p.id}" ${i ? "hidden" : ""}>
<figure>${photo(p)}<figcaption>${demo}</figcaption></figure>
<p class="label">${p.group}</p><p>${p.text}</p>${details(p)}
</div></article>`,
  )
  .join("")}</div>
<p class="note">${costs}</p></section>
<section class="night block" id="packs"><div class="wrap">
<p class="label">Packs comerciales</p><h2 class="reveal">Mejor en conjunto<i>.</i></h2>
<div class="packs">${packs.map(pack).join("")}</div>
<p class="note">* Ahorro de referencia para el alcance inicial.${biz.integralApproved ? "" : " Precio del pack integral sujeto a aprobación comercial."} ${costs} Imágenes ilustrativas con QR de demostración sin funcionamiento.</p>
</div></section>
<section class="block" id="ejemplos">
<div class="wrap"><p class="label">Personalización</p><div class="gallerybar"><h2 class="reveal">Así se vería tu marca<i>.</i></h2>${controls("Diseño")}</div></div>
<div class="rail" tabindex="0" aria-label="Ejemplos de personalización" role="region">
${examples.map(([key, name, line, id]) => `<a href="#cotizar" data-select="extra-${id}" aria-label="${name} ${line}. Solicitar cotización">${scene(key, line)}<div><strong>${name}</strong> ${line}${arrow}</div></a>`).join("")}</div>
<p class="note wrap">${demo}</p>
<div class="wrap split extras" id="extras"><div><p class="label">Más servicios</p><h2>Otras formas de conectar<i>.</i></h2></div>
<div>${extras.map((p) => `<a href="#cotizar" data-select="${p.id}">${p.name}<span>Solicitar cotización ${arrow}</span></a>`).join("")}</div></div>
</section>
<section class="process block" id="proceso"><div class="wrap split">
<div><p class="label">Cómo funciona</p><h2>De la idea<br> a tu negocio.</h2><a href="#cotizar" class="btn dark">Solicitar una propuesta ${arrow}</a></div>
<ol>${steps.map(([t, d], i) => `<li class="reveal"><b>0${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>
</div></section>
<section class="wrap block split" id="faq"><div><p class="label">Preguntas frecuentes</p><h2>Antes de<br> empezar<i>.</i></h2></div>
<div>${faqs.map(([q, a]) => `<details><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="night block" id="cotizar"><div class="wrap split">
<div><p class="label">Contacto y cotización</p><h2>Hablemos de tu negocio<i>.</i></h2>
<p>${biz.endpoint ? "Selecciona lo que te interesa y envíanos tus datos." : "Puedes preparar y descargar tu solicitud. El envío aún no está habilitado y tus datos se quedan en este dispositivo."}</p>
${biz.email ? `<a class="link" href="mailto:${biz.email}">${biz.email}</a>` : ""}
${biz.whatsapp ? `<a class="link" href="https://wa.me/${biz.whatsapp}">WhatsApp ${arrow}</a>` : ""}
</div>
<form data-endpoint="${biz.endpoint}" method="post">
<fieldset><legend>¿Qué te interesa?</legend>
${[...products, ...packs, ...extras].map((p) => `<label><input type="checkbox" name="servicios" value="${p.name}" id="pick-${p.id}">${p.name}</label>`).join("")}
</fieldset>
<div class="fields">
${[
  ["Nombre", "text", "name"],
  ["Nombre del negocio", "text", "organization"],
  ["Comuna", "text", "address-level2"],
  ["Correo electrónico", "email", "email"],
  ["WhatsApp", "tel", "tel"],
]
  .map(
    ([label, type, auto]) =>
      `<label>${label}<input required type="${type}" name="${label}" autocomplete="${auto}" maxlength="120" ${type === "tel" ? 'pattern="[+0-9 ()\\-]{8,22}" title="Ingresa tu número con código de país"' : ""}></label>`,
  )
  .join("")}
<label>Información adicional (opcional)<textarea name="Información adicional" rows="3" maxlength="2000"></textarea></label>
</div><button class="btn" type="submit" disabled>${biz.endpoint ? "Enviar solicitud" : "Descargar solicitud"} ${icon(biz.endpoint ? "arrow" : "down")}</button>
<p role="status"></p></form></div></section>
</main>
<footer class="night"><div class="wrap">${logo(true)}<span>© PuntoVisible · Chile</span><a href="#inicio">Volver arriba ${icon("down")}</a></div></footer>
<dialog aria-label="Ficha comercial"><div><a target="_blank" rel="noopener">Ampliar ficha ${arrow}</a><button aria-label="Cerrar ficha" class="circle">${icon("plus")}</button></div><img alt=""></dialog>
</body></html>`;
}
