export const siteConfig = {
  name: "Jesús es Rey",
  shortName: "Jesús es Rey",
  tagline: "Donde Cristo reina, ocurren milagros",
  description:
    "Iglesia cristiana en Corrientes. Una comunidad para conocer a Jesús, crecer en la fe y caminar juntos.",
  location: {
    address: "Murcia 528",
    city: "Corrientes",
    country: "Argentina",
    full: "Murcia 528, Corrientes, Argentina",
    mapsUrl: "",
  },
  schedule: [
    {
      id: "youth",
      name: "Reunión de jóvenes",
      day: "Sábados",
      time: "19:00",
      description: "Un espacio para jóvenes que buscan conocer a Dios y crecer en comunidad.",
    },
    {
      id: "general",
      name: "Reunión general",
      day: "Domingos",
      time: "19:00",
      description: "Nuestra reunión familiar para adorar a Dios y compartir su Palabra.",
    },
  ],
  contact: {
    instagram: "https://www.instagram.com/iglesiajesusesrey/",
    whatsappChannel: "https://whatsapp.com/channel/0029VbBWjZIInlqQweShp22x",
    email: "",
    phone: "",
  },
  giving: {
    enabled: false,
    alias: "",
    holder: "",
    bank: "",
    instructions:
      "Pronto vas a encontrar acá los datos para ofrendar o diezmar. Si necesitás ayuda, escribinos por nuestros canales de contacto.",
  },
} as const;

export type NavItem = { label: string; href: string };

export const publicNav: NavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Quiénes somos", href: "/about" },
  { label: "Nuestra fe", href: "/beliefs" },
  { label: "Reuniones", href: "/schedule" },
  { label: "Novedades", href: "/news" },
  { label: "Devocionales", href: "/devotionals" },
  { label: "Galería", href: "/gallery" },
  { label: "Ofrendar", href: "/giving" },
  { label: "Contacto", href: "/contact" },
];

export const adminNav: NavItem[] = [
  { label: "Resumen", href: "/admin" },
  { label: "Páginas", href: "/admin/pages" },
  { label: "Agenda", href: "/admin/events" },
  { label: "Anuncios", href: "/admin/news" },
  { label: "Devocionales", href: "/admin/devotionals" },
  { label: "Galería", href: "/admin/gallery" },
  { label: "Personas", href: "/admin/people" },
  { label: "Peticiones", href: "/admin/prayer-requests" },
  { label: "Notificaciones", href: "/admin/notifications" },
  { label: "Roles", href: "/admin/roles" },
  { label: "Configuración", href: "/admin/settings" },
  { label: "Auditoría", href: "/admin/audit" },
];
