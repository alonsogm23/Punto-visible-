import { cp, writeFile, rm, mkdir } from "node:fs/promises";
import sharp from "sharp";
import { business as biz, products, packs } from "./catalog.js";
import { render } from "./page.js";

import { sitemap, servicePath } from "./seo.js";
import { renderService } from "./service-page.js";

const release = process.argv.includes("--release");
if (release && biz.integralSheetPrice !== biz.integralPrice)
  throw Error(
    "Actualiza el WebP integral y su valor impreso antes de publicar.",
  );
const all = [...products, ...packs];
if (
  release &&
  (!biz.integralApproved ||
    !biz.email ||
    !biz.whatsapp ||
    !biz.endpoint.startsWith("https://"))
)
  throw Error(
    "Falta aprobar el pack integral o completar los canales comerciales y la recepción HTTPS.",
  );
await rm("dist", { recursive: true, force: true });
await cp("public", "dist", { recursive: true });
if (biz.integralSheetPrice !== biz.integralPrice)
  await rm("dist/fichas/" + packs[1].sheet + ".webp");
for (const file of ["app.js", "style.css", "service.css"])
  await cp("src/" + file, "dist/" + file);

const clp = (n) => "$" + new Intl.NumberFormat("es-CL").format(n);
async function renderSheetPrices(item) {
  if (!["whatsapp", "resenas", "placas", "integral"].includes(item.id)) return;
  const integral = item.id === "integral";
  const x = item.id === "resenas" ? 483 : 31;
  const price = item.price;
  const priceMarkup = integral ? "" : `
    <rect x="${x-4}" y="505" width="270" height="58" fill="#F5F5F2"/>
    <text x="${x}" y="548" font-size="40" font-weight="700">${clp(price)}<tspan dx="8" font-size="11">CLP</tspan></text>`;
  let savings = "";
  if (item.parts) {
    const separate = item.parts.reduce((sum, p) => sum + p.price, 0);
    const y = integral ? 463 : 454;
    savings = `
      <rect x="27" y="${y-4}" width="${integral ? 321 : 278}" height="37" fill="#F5F5F2"/>
      <rect x="31" y="${y}" width="122" height="27" rx="4" fill="#F97316"/>
      <text x="92" y="${y+18}" text-anchor="middle" font-size="12" font-weight="700">Ahorras ${clp(separate-price)}</text>
      <text x="164" y="${y+18}" font-size="12">Por separado ${clp(separate)}</text>`;
  }
  // The actual integral price stays at its approved value, printed in the original.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1920" viewBox="0 0 800 600">
    <g font-family="DejaVu Sans, sans-serif" fill="#17212B">${priceMarkup}${savings}</g>
  </svg>`;
  await sharp("public/fichas/" + item.sheet + ".webp")
    .composite([{input:Buffer.from(svg)}])
    .webp({quality:92, effort:5})
    .toFile("dist/fichas/" + item.sheet + ".webp");
}

for (const item of all) {
  await renderSheetPrices(item);
  const [left, top, width, height] = item.crop;
  const scene = sharp("public/fichas/" + item.sheet + ".webp").extract({
    left,
    top,
    width,
    height,
  });
  for (const size of [440, 680, 1200]) {
    await scene
      .clone()
      .resize(size)
      .webp({ quality: 83, effort: 5 })
      .toFile("dist/" + item.id + size + ".webp");
  }
}
await sharp("public/escenas/portada.webp")
  .resize(1200, 630)
  .jpeg({ quality: 88 })
  .toFile("dist/social.jpg");
await writeFile("dist/index.html", render(release));
await writeFile(
  "dist/robots.txt",
  release
    ? "User-agent: *\nAllow: /\nSitemap: " + biz.origin + "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
);
for (const p of products) {
  const directory = "dist/" + servicePath(p);
  await mkdir(directory, { recursive: true });
  await writeFile(directory + "index.html", renderService(p, release));
}
// Only list the canonical .cl URLs, even when building the GitHub preview.
await writeFile("dist/sitemap.xml", sitemap());
