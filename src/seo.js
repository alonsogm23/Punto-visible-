import { business as biz, products } from "./catalog.js";
import { services } from "./services.js";

const home = biz.origin + "/";
const org = { "@id": home + "#organizacion" };
const site = { "@id": home + "#sitio" };
export const servicePath = (p) => services[p.id].slug + "/";
export const serviceUrl = (p) => home + servicePath(p);
export const sitemap = () =>
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [home, ...products.map(serviceUrl)].map(url => '  <url><loc>' + url + '</loc></url>').join("\n") +
  "\n</urlset>\n";

function graph(p, title, description, url) {
  const page = {
    "@type": "WebPage", "@id": url + "#pagina", url, name: title,
    description, inLanguage: "es-CL", isPartOf: site,
  };
  const graph = [
    { "@type": "Organization", ...org, name: "PuntoVisible", url: home,
      logo: home + "PV-Logo-Transparente-ajustado.svg", areaServed: "Chile",
      ...(biz.email ? { email: biz.email } : {}),
      ...(biz.instagram ? { sameAs: [biz.instagram] } : {}) },
    { "@type": "WebSite", ...site, name: "PuntoVisible", url: home, inLanguage: "es-CL", publisher: org },
    page,
  ];
  if (!p) {
    graph.push({ "@type": "ItemList", name: "Soluciones de PuntoVisible",
      itemListElement: products.map((item, i) => ({
        "@type": "ListItem", position: i + 1, name: services[item.id].heading, url: serviceUrl(item),
      })) });
  } else {
    const physical = ["whatsapp", "resenas"].includes(p.id);
    page.mainEntity = { "@id": url + "#solucion" };
    page.breadcrumb = { "@id": url + "#ruta" };
    graph.push({
      ...page.mainEntity, name: services[p.id].heading, url, description,
      image: home + p.id + "1200.webp",
      ...(physical ? { "@type": "Product", brand: { "@type": "Brand", name: "PuntoVisible" } }
        : { "@type": "Service", provider: org, areaServed: "Chile", serviceType: p.name }),
      offers: {
        "@type": "Offer", url, seller: org, priceCurrency: "CLP",
        ...(p.prefix === "Desde" ? { priceSpecification: {
          "@type": "PriceSpecification", minPrice: p.price, priceCurrency: "CLP",
        } } : { price: p.price }),
      },
    }, {
      "@type": "BreadcrumbList", ...page.breadcrumb,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "PuntoVisible", item: home },
        { "@type": "ListItem", position: 2, name: services[p.id].label, item: url },
      ],
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c");
}

// Cloudflare only replaces this explicit preview tag on the public catalog.
export const previewTag = '<meta name="robots" content="noindex" data-pv-preview>';
export function head(release, p) {
  const base = p ? "../" : "";
  const url = p ? serviceUrl(p) : home;
  const { title, description } = p ? services[p.id] : {
    title: "PuntoVisible | Placas QR y diseño web para pymes en Chile",
    description: "Placas QR para WhatsApp y reseñas de Google, creación de perfiles en Google Maps y páginas web para pymes en Chile. Compara precios en pesos chilenos.",
  };
  const image = p ? p.id + "1200.webp" : "social.jpg";
  return `<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
${release ? '<meta name="robots" content="max-image-preview:large">' : previewTag}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="PuntoVisible">
<meta property="og:locale" content="es_CL"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${home + image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.ico"><link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}favicon-180.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}fuentes/Manrope/Manrope_700Bold.woff2">
<link rel="stylesheet" href="${base}fuentes/fuentes.css"><link rel="stylesheet" href="${base}style.css?v=correo1">
<script type="application/ld+json">${graph(p, title, description, url)}</script>
${p ? '<link rel="stylesheet" href="../service.css">' : '<script defer src="app.js?v=correo1"></script>'}
</head>`;
}
