import { prisma } from "./prisma";

export const DEFAULT_SETTINGS = {
  id: "default",
  studioName: "Gabi Depil",
  tagline: "Especialista em Depilação",
  heroTitle: "Cuidado, leveza e autoestima em cada atendimento",
  heroSubtitle:
    "Especialista no Método Espanhol, Clareamento Corporal e Íntimo, e Tratamento para Foliculite. Mais de 6 mil atendimentos realizados em Salvador.",
  instagramHandle: "gabi_depiil",
  instagramUrl: "https://www.instagram.com/gabi_depiil/",
  whatsappPhone: "5571987687031",
  whatsappDisplay: "(71) 98768-7031",
  courseWhatsappPhone: "5571987721506",
  courseWhatsappDisplay: "(71) 98772-1506",
  addressLine: "R. Santos Titara, 12 - Massaranduba",
  cityState: "Salvador - BA",
  zipCode: "40435-480",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Gabi+Depil+R.+Santos+Titara,+12+-+Massaranduba,+Salvador+-+BA,+40435-480",
  googleReviewUrl:
    "https://www.google.com/search?q=Gabi+Depil+Massaranduba+Salvador",
  pixKey: "",
  pixHolderName: "Gabriela",
  pixInstructions:
    "O pagamento pode ser feito presencialmente no estúdio ou via Pix manual. Se preferir antecipar, copie a chave Pix e envie o comprovante no WhatsApp.",
  noticeEnabled: true,
  noticeText:
    "Agenda aberta! Escolha seus serviços e reserve seu horário online direto pelo site.",
  noticeLinkLabel: "Agendar agora",
  noticeLinkUrl: "#agendamento",
  slotIntervalMinutes: 30,
  bufferMinutes: 10,
  minAdvanceHours: 2,
  cancellationHours: 4,
  maxBookingDaysAhead: 45,
  autoWhatsappEnabled: false,
};

export const DEFAULT_HOURS = [
  {
    id: "h0",
    dayOfWeek: 0,
    isOpen: false,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h1",
    dayOfWeek: 1,
    isOpen: false,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h2",
    dayOfWeek: 2,
    isOpen: true,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h3",
    dayOfWeek: 3,
    isOpen: true,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h4",
    dayOfWeek: 4,
    isOpen: true,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h5",
    dayOfWeek: 5,
    isOpen: true,
    openTime: "09:00",
    closeTime: "18:00",
    breakStart: null,
    breakEnd: null,
  },
  {
    id: "h6",
    dayOfWeek: 6,
    isOpen: true,
    openTime: "09:00",
    closeTime: "16:00",
    breakStart: null,
    breakEnd: null,
  },
];

export async function getPublicSiteData() {
  try {
    const [settings, hours, categories, reviews, courses] = await Promise.all([
      prisma.studioSettings.findUnique({ where: { id: "default" } }),
      prisma.businessHour.findMany({ orderBy: { dayOfWeek: "asc" } }),
      prisma.category.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: {
          services: {
            where: { active: true },
            orderBy: [
              { featured: "desc" },
              { sortOrder: "asc" },
              { name: "asc" },
            ],
          },
        },
      }),
      prisma.review.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.course.findMany({
        where: { active: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return {
      dbConnected: true,
      settings: settings ?? DEFAULT_SETTINGS,
      hours: hours.length > 0 ? hours : DEFAULT_HOURS,
      categories,
      reviews,
      courses,
    };
  } catch {
    return {
      dbConnected: false,
      settings: DEFAULT_SETTINGS,
      hours: DEFAULT_HOURS,
      categories: [],
      reviews: [],
      courses: [],
    };
  }
}
