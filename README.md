# PuntoVisible

Catálogo en español de Chile, con una portada y cuatro páginas de servicios. HTML estático generado con Node, CSS y JavaScript nativo. Sharp prepara versiones WebP a partir de las fotos de las fichas y la imagen para redes. No hay llamadas de terceros al cargar la página.

## Vista de prueba

Cada actualización de main ejecuta .github/workflows/pages-preview.yml. GitHub Pages publica solo dist en https://alonsogm23.github.io/Punto-visible-/ con la directiva noindex. Es una página pública. La directiva no controla el acceso al contenido.

## Dominio público

El Worker puntovisible-web entrega el catálogo en https://puntovisible.cl/ y redirige www a ese dominio. El código de cloudflare/worker.js se despliega por separado, después del sitio estático. El Worker permite el rastreo en robots.txt y reemplaza solo la etiqueta de vista previa en las rutas públicas con URL canónica coincidente. La copia de GitHub conserva noindex. No conectes el dominio directamente en GitHub Pages mientras se use este origen.

Los textos de las fichas están en src/services.js. El mapa del sitio y los datos estructurados se generan desde src/seo.js. Si cambias una ruta, actualiza el conjunto pages del Worker y añade una redirección permanente desde la anterior. Tras npm run build, ejecuta node tests/seo.mjs para comprobar ambas versiones. Al publicar revisa también robots.txt, sitemap.xml, la portada y las fichas en el dominio público.

## Desarrollo local

Usa Node 22.12 o posterior y npm desde la raíz del proyecto.

```sh
npm ci
npm start
```

Abre http://localhost:4173/ y vuelve a ejecutar el comando tras cada cambio. Para cambiar el puerto usa `PORT=4200 npm start`. El servidor es solo para desarrollo. `npm run build` regenera dist y añade noindex. Si ya tienes el ZIP compilado, extráelo y ejecuta `python3 -m http.server 4173 --bind 127.0.0.1` dentro de la carpeta que contiene index.html.

## Edición

- En src/catalog.js se definen los productos, precios en CLP, datos de contacto y alcance. Los totales y ahorros de los packs se calculan sumando los componentes. Los ahorros del pack integral se refieren al precio inicial.
- La variable integralPrice permite simular otro precio. Mantén integralApproved en false hasta tener aprobación. Si el precio cambia, reemplaza la ficha oficial de public/fichas conservando su nombre y composición y actualiza integralSheetPrice con el valor que muestra. La vista de revisión omite la ficha antigua si los precios difieren. Comprueba también los importes impresos de las demás fichas tras cualquier cambio. Los recortes usan coordenadas en píxeles desde la esquina superior izquierda.
- src/page.js genera la estructura y los textos. src/style.css contiene el diseño y los ajustes de movimiento reducido. src/app.js controla las interacciones y el formulario.
- La lista gallery en src/catalog.js mantiene los ejemplos ilustrativos. Para un caso real usa imágenes autorizadas en public/escenas y public/movil y un caseUrl válido. Los ejemplos sin caseUrl deben indicar el identificador de un servicio existente.
- El pie muestra únicamente los canales configurados en business. Usa email, whatsapp con código de país y solo dígitos, instagram con la URL del perfil, privacyUrl y termsUrl para los documentos publicados. Con whatsapp configurado, la acción del formulario abre un chat con los servicios elegidos. El visitante debe enviar el mensaje. El enlace omite los campos de contacto y el texto libre.
- Las fichas comerciales completas se abren a pedido. El proceso de compilación produce fotos de 440, 680 y 1200 px. Para Inter se distribuyen subconjuntos latinos y se conservan los originales como respaldo. Para regenerarlos con FontTools y Brotli, ejecuta desde la raíz la siguiente orden para cada archivo original de Inter, sustituyendo las rutas.

```sh
pyftsubset ruta-original.woff2 --flavor=woff2 --unicodes=U+0000-00FF,U+0100-017F,U+0300-036F,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212 --layout-features='*' --output-file=ruta-original-latin.woff2
```

- Todo lo que se coloque en public se distribuye. Conserva los originales PNG, material interno y credenciales fuera de este directorio y del repositorio.

## Recepción de solicitudes

El sitio público envía las cotizaciones a /api/cotizaciones por HTTPS desde el mismo origen. Las vistas locales y de GitHub Pages solo descargan un TXT. El correo público contacto@puntovisible.cl recibe mensajes directos mediante Email Routing. Las solicitudes del formulario se entregan directamente al mismo correo de destino verificado.

Para desplegar cloudflare/worker.js, conserva el módulo index.js y estos tres recursos de Cloudflare.

- QUOTES es un enlace send_email restringido al destino verificado.
- QUOTE_TO es un secret_text con ese mismo destino. Mantén su valor fuera del repositorio. Al cambiar el destinatario, actualiza ambos recursos y la regla de Email Routing.
- QUOTE_LIMIT es un enlace ratelimit de 5 solicitudes por minuto por IP. Conserva su identificador de espacio de nombres en los despliegues.

La validación de servicios debe coincidir con src/catalog.js. El Worker solo confirma la solicitud tras recibir un identificador de mensaje. La aceptación del correo y la entrega en bandeja son comprobaciones separadas. Un error conserva los campos y el enlace al correo sirve como alternativa.

## Pruebas

Con Python 3, Playwright para Python y Chromium instalados, ejecuta `npm test`. Si no hay Chromium del sistema, instala el navegador con `python -m playwright install chromium` tras instalar Playwright. El puerto 4189 debe estar libre. La prueba está diseñada para la vista de revisión sin endpoint. Mide la carga local de los recursos, LCP y cambios de diseño, revisa ocho anchos y ejecuta recorridos completos y axe en 390, 768 y 1440 px. Incluye la selección múltiple, la validación de ambos medios de contacto, la descarga local, la navegación táctil emulada y la comprobación de noindex. No sustituye mediciones en producción ni pruebas manuales en dispositivos físicos.

## Lanzamiento comercial

1. Para un alojamiento independiente configura los canales adicionales y conserva el envío por HTTPS. Prueba la recepción real y los errores antes del cambio. El precio inicial del pack integral ya está aprobado.
2. Verifica los textos de privacidad y condiciones, el dominio y los registros DNS del alojamiento elegido. Configura el dominio final en business.origin sin barra final.
3. Para publicar directamente en un alojamiento comercial, usa `npm ci` y `npm run release`. Si falla, descarta el dist anterior. Esta compilación retira noindex y habilita robots.txt para el dominio final. No publiques la raíz del repositorio.
4. Si cambia el alojamiento, verifica HTTPS, redirecciones, URL canónicas, imágenes, mapa del sitio y recepción de una solicitud antes de retirar la versión previa. Mantén noindex en el origen de prueba.
