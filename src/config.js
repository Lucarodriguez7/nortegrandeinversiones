// ═══════════════════════════════════════════════════════════════
//  CONFIG.JS — Norte Grande Inversiones
// ═══════════════════════════════════════════════════════════════

const config = {

  brand: {
    name:          "Norte Grande Inversiones",
    slogan:        "Invertí con inteligencia. Viví con propósito.",
    logoText:      "Norte Grande",
    logoImage:     "https://imgur.com/ZMsCmdR.jpg",
    logoImageDark: "https://imgur.com/ZMsCmdR.jpg",
    tagline:       "Inversiones Inmobiliarias",
    foundedYear:   "2018",
  },

  colors: {
    primary:     "#0A0A0A",
    accent:      "#8C7355",
    accentDark:  "#6B5640",
    background:  "#F7F5F2",
    surface:     "#FFFFFF",
    surfaceAlt:  "#F0EDE8",
    text:        "#0A0A0A",
    textMuted:   "#6B6560",
    textLight:   "#FFFFFF",
    border:      "#E0DBD4",
    borderDark:  "#C8C0B8",
    overlay:     "rgba(10,10,10,0.58)",
    heroOverlay: "rgba(10,10,10,0.50)",
  },

  fonts: {
    heading:     "\'Fraunces\', Georgia, serif",
    body:        "\'Plus Jakarta Sans\', system-ui, sans-serif",
    accent:      "\'Playfair Display\', Georgia, serif",
    data:        "\'DM Mono\', monospace",
    googleFontsUrl: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Mono:wght@300;400&display=swap",
  },

  hero: {
    headline:    "Transformando la experiencia\ninmobiliaria.",
    subheadline: "Propiedades seleccionadas en Santiago del Estero. Asesoramiento profesional para inversores y familias que buscan su lugar.",
    image:       "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=85",
    imageAlt:    "Norte Grande Inversiones",
    stats: [
      { value: 150, suffix: "+", label: "Propiedades vendidas",  icon: "home"  },
      { value: 7,   suffix: "",  label: "Años de experiencia",   icon: "clock" },
      { value: 98,  suffix: "%", label: "Clientes satisfechos",  icon: "star"  },
      { value: 300, suffix: "+", label: "Familias asesoradas",   icon: "users" },
    ],
  },

  nav: {
    links: [
      { label: "Propiedades", href: "/propiedades" },
      { label: "Tasación",    href: "/tasacion"    },
      { label: "Proceso",     href: "/proceso"     },
      { label: "Nosotros",    href: "/nosotros"    },
      { label: "Contacto",    href: "/contacto"    },
    ],
    ctaLabel: "Consultar ahora",
  },

  properties: {
    featuredTitle:    "Propiedades destacadas",
    featuredSubtitle: "Seleccionadas por nuestro equipo.",
    listTitle:        "Todas las propiedades",
    listSubtitle:     "Explorá nuestro portfolio.",
    showMap:          false,
    defaultView:      "grid",
    cardsPerRow:      3,
  },

  tasacion: {
    title:    "Tasamos tu propiedad",
    subtitle: "Sin costo, sin compromiso.",
    headline: "Conocé el valor real\nde tu propiedad hoy.",
    body:     "Nuestro equipo analiza tu propiedad con datos del mercado de Santiago del Estero actualizados y años de experiencia en la zona.",
    image:    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=80",
    benefits: [
      { icon: "clock",  text: "Respuesta en 24 horas"      },
      { icon: "shield", text: "Tasadores matriculados"      },
      { icon: "chart",  text: "Datos de mercado actuales"   },
      { icon: "check",  text: "Sin costo ni compromiso"     },
    ],
    formTitle: "Solicitá tu tasación gratuita",
  },

  proceso: {
    title:    "Proceso de venta",
    subtitle: "Así trabajamos con vos.",
    headline: "Tu venta, paso a paso,\nsin sorpresas.",
    body:     "Acompañamos cada etapa del proceso con transparencia y dedicación. Desde la tasación hasta la escritura.",
    steps: [
      { number: "01", title: "Tasación gratuita",       body: "Analizamos tu propiedad con datos reales para determinar el precio óptimo.",              icon: "search"    },
      { number: "02", title: "Publicación premium",     body: "Fotografía profesional y publicación en todos los portales inmobiliarios.",               icon: "camera"    },
      { number: "03", title: "Calificación de interesados", body: "Filtramos a cada interesado para que solo recibas visitas de compradores serios.",    icon: "users"     },
      { number: "04", title: "Negociación estratégica", body: "Negociamos en tu nombre con experiencia para obtener las mejores condiciones.",            icon: "handshake" },
      { number: "05", title: "Documentación y cierre",  body: "Gestionamos toda la documentación legal y te acompañamos hasta la escritura.",            icon: "document"  },
      { number: "06", title: "Post-venta",              body: "Seguimos disponibles después del cierre para cualquier gestión adicional.",               icon: "star"      },
    ],
  },

  about: {
    title:    "Sobre nosotros",
    subtitle: "Quiénes somos.",
    headline: "Años conectando\npersonas con\nsus propiedades.",
    body:     "Norte Grande Inversiones nació con una convicción simple: el proceso de comprar o vender una propiedad en Santiago del Estero merece ser transparente, profesional y sin sorpresas. Hoy somos referentes en el mercado local.",
    image:    "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=80",
    values: [
      { title: "Transparencia", body: "Precios reales, información honesta y comunicación clara en cada paso del proceso."       },
      { title: "Experiencia",   body: "Años operando en el mercado local nos dan una perspectiva única sobre cada zona."         },
      { title: "Dedicación",    body: "Cada cliente recibe atención personalizada de principio a fin, sin excepción."            },
    ],
    team: [
      {
        name:     "Equipo Norte Grande",
        role:     "Asesores Inmobiliarios",
        image:    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
        linkedin: null,
      },
    ],
  },

  contact: {
    phone:           "+54 9 3855 44-1919",
    whatsapp:        "5493855441919",
    email:           "nortegrandeinversiones@gmail.com",
    address:         "Santiago del Estero, Argentina",
    hours:           "Lun–Vie 9:00–18:00 / Sáb 10:00–14:00",
    instagram:       null,
    instagramHandle: null,
    facebook:        null,
    maps:            null,
    whatsappMessage: "Hola! Me contacto desde su sitio web. Quisiera obtener más información sobre sus propiedades.",
  },

  stats: [
    { value: 150, suffix: "+", label: "Propiedades vendidas",  icon: "home"  },
    { value: 7,   suffix: "",  label: "Años de experiencia",   icon: "clock" },
    { value: 98,  suffix: "%", label: "Clientes satisfechos",  icon: "star"  },
    { value: 300, suffix: "+", label: "Familias asesoradas",   icon: "users" },
  ],

  testimonials: [
    {
      name:   "Cliente Norte Grande",
      role:   "Comprador en Santiago del Estero",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&q=80",
      rating: 5,
      text:   "Excelente atención y asesoramiento. Encontramos la propiedad ideal en tiempo récord. Muy profesionales en todo el proceso.",
    },
    {
      name:   "Inversor satisfecho",
      role:   "Vendió en Santiago del Estero",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&q=80",
      rating: 5,
      text:   "El proceso de venta fue mucho más simple de lo que esperaba. En pocas semanas cerramos al precio que queríamos. Los recomiendo sin dudar.",
    },
    {
      name:   "Familia Rodríguez",
      role:   "Compraron su primera casa",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80",
      rating: 5,
      text:   "Nos guiaron en cada paso. Como compradores primerizos teníamos muchas dudas y siempre tuvimos respuesta rápida y honesta.",
    },
  ],

  footer: {
    tagline:   "Invertí con inteligencia. Viví con propósito.",
    copyright: `© ${new Date().getFullYear()} Norte Grande Inversiones. Todos los derechos reservados.`,
  },

  tokko: {
    enabled:    false,
    apiKey:     "",
    apiBaseUrl: "/api",
  },

};

export default config;