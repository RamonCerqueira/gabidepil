"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "O que torna o Método Espanhol diferente da cera comum?",
    a: "A cera elástica do Método Espanhol é aplicada em temperatura confortável e adere principalmente ao pelo, não à pele. Isso proporciona uma remoção mais suave, menos desconforto, menor risco de irritação e resultados mais duradouros.",
  },
  {
    q: "Como devo me preparar antes do meu atendimento?",
    a: "Evite usar óleos, cremes ou hidratantes no dia da sessão e faça uma esfoliação leve cerca de 48 horas antes. O pelo deve estar com o comprimento ideal (cerca de 0,5 cm) para garantir melhor aderência e acabamento uniforme.",
  },
  {
    q: "O clareamento corporal e íntimo é seguro para todos os tons de pele?",
    a: "Sim. Trabalhamos com protocolos individualizados e ativos seguros, respeitando a sensibilidade e o fototipo de cada pele. Durante o atendimento, orientamos os cuidados em casa para potencializar e manter o resultado.",
  },
  {
    q: "Como funciona a confirmação e o pagamento do agendamento online?",
    a: "Você escolhe seus serviços, consulta os horários livres em tempo real e conclui a pré-reserva. Em seguida, enviamos a confirmação direta pelo WhatsApp. O pagamento pode ser feito via Pix manual ou presencialmente no estúdio.",
  },
  {
    q: "Preciso ter experiência para fazer o Curso Epilação VIP Iniciante?",
    a: "Não! O curso foi estruturado especialmente para quem está começando do zero ou deseja aperfeiçoar a técnica no Método Espanhol. É 100% presencial, com prática supervisionada em modelos, certificado e coffee break.",
  },
];

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-line border-y border-line">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="py-1">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full py-5 flex items-center justify-between gap-6 text-left group"
            >
              <span className="font-display text-xl sm:text-2xl font-medium text-espresso group-hover:text-rose-dark transition">
                {item.q}
              </span>
              <span
                className={`w-8 h-8 shrink-0 rounded-full border flex items-center justify-center transition ${
                  isOpen
                    ? "bg-espresso border-espresso text-ivory"
                    : "border-line text-espresso-soft group-hover:border-rose group-hover:text-rose"
                }`}
              >
                {isOpen ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100 pb-6"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-sm sm:text-base text-espresso-soft leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
