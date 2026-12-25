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
for (const item of all) {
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
