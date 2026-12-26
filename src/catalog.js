export const business = {
  origin: "https://puntovisible.cl",
  email: "contacto@puntovisible.cl",
  whatsapp: "34614033763", // E.164 sin signo +
  endpoint: "https://puntovisible.cl/api/cotizaciones", // URL HTTPS que acepte JSON y confirme con 2xx
  instagram: "",
  privacyUrl: "",
  termsUrl: "",
  integralApproved: true,
  integralSheetPrice: 139990, // Valor impreso en el WebP oficial
  integralPrice: 139990,
};

export const products = [
  {
    id: "whatsapp",
    name: "Placa exterior para WhatsApp",
    group: "Señalética personalizada",
    price: 24990,
    sheet: "PV-01-WhatsApp",
    crop: [1150, 302, 1280, 1450],
    alt: "Placa acrílica de WhatsApp junto a la entrada de un local",
    text: "Incluso con la puerta cerrada, quienes pasen por tu local podrán escanear la placa y escribirte directamente.",
    includes: [
      "Código QR directo al chat de WhatsApp",
      "Diseño con tu logotipo y colores",
    ],
  },
  {
    id: "resenas",
    name: "Placa de reseñas en Google",
    group: "Señalética personalizada",
    price: 16990,
    sheet: "PV-05-Resenas",
    crop: [116, 302, 1310, 1450],
    alt: "Placa transparente de reseñas sobre el mostrador",
    text: "Invita a tus clientes a contar su experiencia justo al terminar la visita. Un escaneo abre el enlace de reseñas de tu negocio.",
    includes: [
      "Placa acrílica con base de sobremesa",
      "QR de reseñas y diseño personalizado",
    ],
  },
  {
    id: "google",
    name: "Perfil de Negocio en Google",
    group: "Presencia digital",
    price: 24990,
    prefix: "Creación",
    sheet: "PV-02-Perfil-Google",
    crop: [116, 302, 1310, 1450],
    alt: "Celular con la ficha de un negocio en Google",
    text: "Muestra cómo llegar, cuándo visitarte y qué ofreces a quienes buscan tu negocio en Google y Maps.",
    includes: [
      "Creación y configuración del perfil comercial",
      "Ubicación, horarios y datos de contacto",
      "Fotografías y servicios",
    ],
  },
  {
    id: "web",
    name: "Desarrollo de página web",
    group: "Desarrollo web",
    price: 85000,
    prefix: "Desde",
    sheet: "PV-04-Pagina-web",
    crop: [116, 302, 1310, 1450],
    alt: "Computador con un sitio de servicios personalizado",
    text: "Una web diseñada para tu marca, fácil de consultar desde el celular y con acceso directo a tus canales de contacto.",
    includes: [
      "Diseño personalizado y adaptable a móviles",
      "Productos, servicios, horarios y valores",
      "Google Maps, WhatsApp y redes sociales",
      "Formulario de contacto",
      "SEO técnico básico y preparación para indexación en Google",
    ],
  },
];
export const packs = [
  {
    id: "placas",
    name: "Pack de dos placas",
    price: 36990,
    sheet: "PV-03-Pack-placas",
    crop: [1148, 302, 1280, 1450],
    alt: "Placas de WhatsApp y de reseñas en Google en un local",
    includes: [
      "Placa exterior de WhatsApp",
      "Placa de sobremesa para reseñas en Google",
      "Diseño personalizado de ambas placas",
    ],
    parts: products.slice(0, 2),
  },
  {
    id: "integral",
    name: "Pack Digital + Señalética",
    price: business.integralPrice,
    prefix: "Desde",
    sheet: "PV-06-Pack-integral",
    crop: [1227, 300, 1214, 1450],
    alt: "Placas de WhatsApp y reseñas junto a un computador con una página web y un celular con el perfil en Google",
    includes: [
      "Ambas placas personalizadas",
      "Creación del Perfil de Negocio en Google",
      "Desarrollo de página web a medida",
    ],
    parts: products,
  },
];
export const extras = [
  "Configuración de WhatsApp Business",
  "Optimización de perfiles existentes en Google",
  "Catálogos digitales",
  "Placas QR personalizadas",
  "Placas para Instagram",
  "Soluciones de comunicación visual",
].map((name, i) => ({ name, id: "extra-" + i }));

export const guidance = { id: "orientacion", name: "Necesito orientación" };

// Una historia de cliente autorizada puede incluir un enlace caseUrl y su propia imagen.
export const gallery = [
  {
    image: "placa-instagram",
    business: "Florería",
    caption: "Una placa para seguir tu Instagram",
    service: "extra-4",
  },
  {
    image: "placa-exterior",
    business: "Local comercial",
    caption: "Tus servicios en la entrada",
    service: "extra-3",
  },
  {
    image: "catalogo",
    business: "Panadería",
    caption: "Un catálogo para elegir antes de pedir",
    service: "extra-2",
  },
  {
    image: "placa-whatsapp",
    business: "Estudio de yoga",
    caption: "Reservas por WhatsApp en recepción",
    service: "extra-3",
  },
];
