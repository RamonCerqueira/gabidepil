import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@gabidepil.com.br";
  const adminPassword = process.env.ADMIN_PASSWORD || "GabiDepil@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Gabriela — Gabi Depil",
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  await prisma.studioSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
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
        "Agenda aberta! Escolha seus serviços e reserve seu horário online com confirmação no WhatsApp.",
      noticeLinkLabel: "Agendar agora",
      noticeLinkUrl: "#agendamento",
      slotIntervalMinutes: 30,
      bufferMinutes: 10,
      minAdvanceHours: 2,
      cancellationHours: 4,
      maxBookingDaysAhead: 45,
      autoWhatsappEnabled: false,
    },
  });

  // Horários reais extraídos do Google Business Profile
  const hours = [
    { dayOfWeek: 0, isOpen: false, openTime: "09:00", closeTime: "18:00" }, // Domingo
    { dayOfWeek: 1, isOpen: false, openTime: "09:00", closeTime: "18:00" }, // Segunda
    { dayOfWeek: 2, isOpen: true, openTime: "09:00", closeTime: "18:00" },  // Terça
    { dayOfWeek: 3, isOpen: true, openTime: "09:00", closeTime: "18:00" },  // Quarta
    { dayOfWeek: 4, isOpen: true, openTime: "09:00", closeTime: "18:00" },  // Quinta
    { dayOfWeek: 5, isOpen: true, openTime: "09:00", closeTime: "18:00" },  // Sexta
    { dayOfWeek: 6, isOpen: true, openTime: "09:00", closeTime: "16:00" },  // Sábado
  ];

  for (const h of hours) {
    await prisma.businessHour.upsert({
      where: { dayOfWeek: h.dayOfWeek },
      update: {},
      create: h,
    });
  }

  // Categorias iniciais (preços ficam vazios/zero ou a definir — a própria cliente cadastra/edita no /admin)
  const categories = [
    {
      name: "Epilação Feminina",
      slug: "epilacao-feminina",
      description:
        "Técnica do Método Espanhol com cera de alta qualidade para mais conforto e menos desconforto.",
      sortOrder: 1,
    },
    {
      name: "Clareamento & Tratamentos",
      slug: "clareamento-e-tratamentos",
      description:
        "Protocolos personalizados para clareamento corporal/íntimo e cuidado com foliculite.",
      sortOrder: 2,
    },
    {
      name: "Combos",
      slug: "combos",
      description:
        "Combine regiões no mesmo atendimento com praticidade e melhor aproveitamento do tempo.",
      sortOrder: 3,
    },
    {
      name: "Blends Naturais",
      slug: "blends-naturais",
      description:
        "Linha de autocuidado para ajudar na prevenção de pelos encravados, foliculite e manchas.",
      sortOrder: 4,
    },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  // Avaliações reais do Google (nota 5,0)
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          authorName: "Ane",
          rating: 5,
          comment:
            "Gabi, passando para te parabenizar que você é uma profissional maravilhosa e seu studio está muito lindo. Amei a depilação e foi super rápido. Sucesso minha princesa!",
          source: "Google",
          dateLabel: "Avaliação verificada",
          sortOrder: 1,
        },
        {
          authorName: "Jemima Fonseca",
          rating: 5,
          comment:
            "Atendimento maravilhoso. Ótima pessoa. Parabéns pelo seu profissionalismo Gabi!",
          source: "Google · Local Guide",
          dateLabel: "Avaliação verificada",
          sortOrder: 2,
        },
        {
          authorName: "Yuri Silva",
          rating: 5,
          comment: "Atendimento maravilhoso!",
          source: "Google",
          dateLabel: "Avaliação verificada",
          sortOrder: 3,
        },
      ],
    });
  }

  // Curso VIP inicial
  const existingCourses = await prisma.course.count();
  if (existingCourses === 0) {
    await prisma.course.create({
      data: {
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
        spotsLabel: "Vagas limitadas por turma",
        active: true,
      },
    });
  }

  console.log("Seed concluído com sucesso.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
