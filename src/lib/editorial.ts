export const fields = {
  location: ["Localização", "Salvador · Massaranduba"],
  visits: ["Atendimentos", "+6.000"],
  stars: ["Nota exibida", "5,0 ★"],
  tier: ["Modalidade", "VIP"],
  treatmentsTitle: [
    "Título dos tratamentos",
    "Tratamentos pensados para conforto, higiene e resultado.",
  ],
  treatmentsText: [
    "Introdução aos tratamentos",
    "Cada sessão segue biossegurança rigorosa e finalização calmante adequada ao seu tipo de pele.",
  ],
  bandLabel: ["Nome do método", "Método Espanhol"],
  bandTitle: ["Título do método", "Menos desconforto, acabamento duradouro."],
  bandText: [
    "Descrição do método",
    "Temperatura confortável, cera de alta aderência ao pelo e cuidado pós-epilação real.",
  ],
  careTitle: ["Título dos protocolos", "Protocolos para rosto e axilas."],
  careText: [
    "Descrição dos protocolos",
    "Foco em uniformização do tom, luminosidade e textura mais lisa — sempre ajustado ao fototipo e à sensibilidade de cada pele.",
  ],
  faceTitle: ["Tratamento facial", "Clareamento de Rosto"],
  faceText: [
    "Texto facial",
    "Renovação suave para reduzir o aspecto opaco, melhorar o viço e uniformizar a pele do rosto.",
  ],
  bodyTitle: ["Tratamento corporal", "Clareamento de Axilas"],
  bodyText: [
    "Texto corporal",
    "Tratamento contínuo para amenizar o escurecimento e deixar a região macia e uniforme.",
  ],
  studioTitle: [
    "Título do estúdio",
    "Um ambiente calmo, privativo e pontual em Massaranduba.",
  ],
  studioText: [
    "Apresentação do espaço",
    "Cada atendimento acontece com hora marcada em espaço reservado, preparado com rigor de higiene para que você fique totalmente à vontade do início ao fim.",
  ],
  reviewsTitle: ["Título das avaliações", "O que dizem nossas clientes."],
  faqTitle: ["Título das dúvidas", "Antes da sua sessão."],
  contactTitle: ["Título do contato", "Onde estamos e canais diretos."],
  hoursTitle: ["Título do expediente", "Horários de atendimento."],
  heroPhoto: ["Capa", "/images/hero-editorial.jpeg"],
  methodPhoto: ["Método", "/images/method-wax.jpg"],
  facePhoto: ["Facial", "/images/hero-editorial1.jpg"],
  bodyPhoto: ["Corporal", "/images/smooth-legs-bg.jpg"],
  studioPhoto: ["Espaço", "/images/studio-atmosphere.jpg"],
  reviewsPhoto: ["Fundo das avaliações", "/images/smooth-legs-bg.jpg"],
} as const;
export type Field = keyof typeof fields;
export const defaults = {
  copy: Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, v[1]]),
  ) as Record<Field, string>,
  treatments: [
    {
      index: "01",
      title: "Epilação Método Espanhol",
      tag: "Cera elástica",
      desc: "Aplicação em temperatura confortável para uma remoção suave, rápida e acabamento uniforme.",
      href: "#agendamento",
    },
    {
      index: "02",
      title: "Clareamento de Rosto",
      tag: "Facial",
      desc: "Protocolo personalizado para devolver viço, luminosidade e uniformidade ao tom da pele.",
      href: "#clareamento",
    },
    {
      index: "03",
      title: "Clareamento de Axilas",
      tag: "Corporal",
      desc: "Ativos seguros focados em renovar a textura e suavizar manchas com cuidado contínuo.",
      href: "#clareamento",
    },
    {
      index: "04",
      title: "Foliculite & Blends Naturais",
      tag: "Pós-epilação",
      desc: "Tratamentos e blends para acalmar a pele, prevenir pelos encravados e prolongar a maciez.",
      href: "#agendamento",
    },
  ],
  faq: [
    {
      q: "O que torna o Método Espanhol diferente da cera comum?",
      a: "A cera elástica é aplicada em temperatura confortável e adere principalmente ao pelo, não à pele. O resultado é uma remoção mais suave, menos desconforto e acabamento duradouro.",
    },
    {
      q: "Como devo me preparar antes do atendimento?",
      a: "Evite óleos, cremes ou hidratantes no dia da sessão e faça uma esfoliação leve cerca de 48 horas antes. O pelo deve estar com cerca de 0,5 cm para melhor aderência.",
    },
    {
      q: "O clareamento facial e de axilas é seguro para todos os tons de pele?",
      a: "Sim. Cada protocolo é ajustado ao fototipo e à sensibilidade da pele, com orientações simples de manutenção para prolongar a uniformidade do tom.",
    },
    {
      q: "Como funcionam os valores e a confirmação do agendamento?",
      a: "Você escolhe os serviços, a data e o horário direto no site. Os valores e a confirmação do horário são enviados logo em seguida pelo WhatsApp.",
    },
    {
      q: "Preciso ter experiência para fazer o Curso Epilação VIP?",
      a: "Não. O curso foi desenhado para iniciantes ou profissionais que querem aperfeiçoar o Método Espanhol, com prática supervisionada em modelos, certificado e coffee break.",
    },
  ],
};
export type Editorial = typeof defaults;
