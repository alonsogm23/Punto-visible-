# PuntoVisible

Sitio comercial de una página, en español de Chile. HTML estático generado con Node, CSS y JavaScript nativo. Sharp prepara versiones WebP a partir de las fotos de las fichas y la imagen para redes. No hay llamadas de terceros al cargar la página.

## Vista de revisión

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
- Todo lo que se coloque en public se distribuye. Conserva los originales PNG, material interno y credenciales fuera de este directorio y del repositorio.

## Recepción de solicitudes

Sin endpoint, el formulario prepara un TXT local. No guarda datos en el servidor. Para habilitar la recepción, configura un servicio HTTPS con validación de datos, protección contra abuso y política de privacidad. Habilita CORS para el dominio final si corresponde. El endpoint público recibe POST de tipo application/json. Las claves son Nombre, Nombre del negocio, Comuna, Correo electrónico, WhatsApp, Información adicional y servicios (lista de nombres). Debe responder 2xx únicamente después de aceptar la solicitud y 4xx o 5xx en caso de error. No debe redirigir. El navegador espera hasta 15 segundos. Prueba la recepción real y los errores antes del lanzamiento. Ninguna clave privada debe aparecer en el cliente.

## Pruebas

Con Python 3, Playwright para Python y Chromium instalados, ejecuta `npm test`. Si no hay Chromium del sistema, instala el navegador con `python -m playwright install chromium` tras instalar Playwright. El puerto 4189 debe estar libre. La prueba está diseñada para la vista de revisión sin endpoint. Mide la carga local de los recursos, LCP y cambios de diseño, revisa ocho anchos y ejecuta recorridos completos y axe en 390 y 1440 px. No sustituye mediciones en producción ni pruebas manuales en dispositivos físicos.

## Publicación

1. Revisa la rama feature/puntovisible-web. Si el remoto sigue sin commits, crea main desde el commit aprobado después de la revisión. Si ya existe main, integra los cambios mediante revisión en GitHub. Evita publicar la rama de trabajo como rama predeterminada de un repositorio vacío.
2. En business configura origin sin barra final, email, whatsapp con código de país y solo dígitos, endpoint HTTPS y la aprobación del pack. Verifica los datos en un entorno de prueba.
3. Ejecuta `npm ci` y `npm run release`. Si falla, no subas un dist anterior. La compilación de producción crea robots.txt y sitemap.xml, y retira noindex.
4. En Vercel selecciona el preset Other, Node 24, compilación `npm run release` y salida dist. En GitHub Pages selecciona GitHub Actions y usa un flujo de Pages que instale Node 24, ejecute los dos comandos del paso 3, suba únicamente dist con actions/upload-pages-artifact y publique con actions/deploy-pages. No publiques la raíz del repositorio.
5. Conecta puntovisible.cl desde la plataforma elegida, configura los registros DNS indicados por el proveedor y activa HTTPS. Verifica la URL canónica, social.jpg, sitemap.xml, las seis fichas, los canales de contacto y la recepción de una solicitud de prueba.
