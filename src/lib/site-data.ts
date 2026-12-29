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

export const DEFAULT_REVIEWS = [
  {
    id: "r1",
    authorName: "Ane",
    rating: 5,
    comment:
      "Gabi, passando para te parabenizar que você é uma profissional maravilhosa e seu studio está muito lindo. Amei a depilação e foi super rápido. Sucesso minha princesa!",
    source: "Google",
    dateLabel: "Avaliação verificada",
  },
  {
    id: "r2",
    authorName: "Jemima Fonseca",
    rating: 5,
    comment:
      "Atendimento maravilhoso. Ótima pessoa. Parabéns pelo seu profissionalismo Gabi!",
    source: "Google · Local Guide",
    dateLabel: "Avaliação verificada",
  },
  {
    id: "r3",
    authorName: "Yuri Silva",
    rating: 5,
    comment: "Atendimento maravilhoso!",
    source: "Google",
    dateLabel: "Avaliação verificada",
  },
];

export const DEFAULT_CATEGORIES = [
  {
    id: "cat-epilacao",
    name: "Epilação Feminina",
    description:
      "Técnica do Método Espanhol com cera elástica em temperatura confortável para menos desconforto.",
    services: [
      {
        id: "svc-axilas",
        name: "Axilas",
        description:
          "Epilação delicada com Método Espanhol e finalização calmante.",
        priceCents: 3500,
        promoPriceCents: null,
        durationMinutes: 20,
        imageUrl: null,
        featured: true,
      },
      {
        id: "svc-virilha-completa",
        name: "Virilha Completa + Perianal",
        description:
          "Atendimento privativo e ágil com cera elástica de alta aderência.",
        priceCents: 8000,
        promoPriceCents: null,
        durationMinutes: 45,
        imageUrl: null,
        featured: true,
      },
      {
        id: "svc-meia-perna",
        name: "Meia Perna",
        description: "Remoção uniforme com acabamento suave e duradouro.",
        priceCents: 5000,
        promoPriceCents: null,
        durationMinutes: 30,
        imageUrl: null,
        featured: false,
      },
      {
        id: "svc-buco",
        name: "Buço",
        description: "Cera suave indicada para regiões sensíveis do rosto.",
        priceCents: 2000,
        promoPriceCents: null,
        durationMinutes: 15,
        imageUrl: null,
        featured: false,
      },
    ],
  },
  {
    id: "cat-clareamento",
    name: "Clareamento & Tratamentos",
    description:
      "Protocolos personalizados para clareamento corporal/íntimo e cuidado com foliculite.",
    services: [
      {
        id: "svc-clareamento-axilas",
        name: "Clareamento de Axilas",
        description:
          "Protocolo renovador para uniformizar o tom e suavizar a textura da pele.",
        priceCents: 9000,
        promoPriceCents: null,
        durationMinutes: 40,
        imageUrl: null,
        featured: true,
      },
      {
        id: "svc-clareamento-intimo",
        name: "Clareamento Íntimo",
        description:
          "Ativos seguros e individuais para luminosidade e cuidado da região.",
        priceCents: 13000,
        promoPriceCents: null,
        durationMinutes: 50,
        imageUrl: null,
        featured: true,
      },
      {
        id: "svc-foliculite",
        name: "Tratamento para Foliculite",
        description:
          "Acalma a pele, desobstrui os poros e ajuda a prevenir pelos encravados.",
        priceCents: 8500,
        promoPriceCents: null,
        durationMinutes: 40,
        imageUrl: null,
        featured: false,
      },
    ],
  },
  {
    id: "cat-combos",
    name: "Combos",
    description:
      "Combine regiões no mesmo atendimento com praticidade e melhor aproveitamento do tempo.",
    services: [
      {
        id: "svc-combo-essencial",
        name: "Axilas + Virilha Completa",
        description: "O combo mais procurado no Método Espanhol.",
        priceCents: 10500,
        promoPriceCents: 9900,
        durationMinutes: 60,
        imageUrl: null,
        featured: true,
      },
      {
        id: "svc-combo-completo",
        name: "Axilas + Virilha + Meia Perna",
        description: "Cuidado completo em uma única sessão otimizada.",
        priceCents: 15500,
        promoPriceCents: 14000,
        durationMinutes: 85,
        imageUrl: null,
        featured: true,
      },
    ],
  },
  {
    id: "cat-blends",
    name: "Blends Naturais",
    description:
      "Linha de autocuidado para ajudar na prevenção de pelos encravados, foliculite e manchas.",
    services: [
      {
        id: "svc-blend-pos",
        name: "Blend Calmante Pós-Epilação",
        description:
          "Ajuda a acalmar, hidratar e prevenir irritações no dia a dia.",
        priceCents: 4500,
        promoPriceCents: null,
        durationMinutes: 10,
        imageUrl: null,
        featured: false,
      },
    ],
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
      categories: DEFAULT_CATEGORIES,
      reviews: DEFAULT_REVIEWS,
      courses: [
        {
          id: "default-course",
          title: "Curso Epilação VIP Iniciante",
          subtitle: "Especialista no Método Espanhol",
          description:
            "Formação presencial com acompanhamento próximo para você aprender na prática a técnica que mais fideliza clientes e começar a atender com segurança e profissionalismo.",
          highlights: [
            "Curso 100% presencial",
            "Prática supervisionada em modelos",
            "Certificado de conclusão",
            "Coffee break incluso",
          ],
          priceCents: null,
          nextDate: null,
          spotsLabel: "Vagas limitadas por turma",
          imageUrl: null,
        },
      ],
    };
  }
}
