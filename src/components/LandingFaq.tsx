"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const FAQ_ITEMS = [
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
];

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="border-t border-line">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full py-6 flex items-center justify-between gap-6 text-left group"
            >
              <span className="text-base sm:text-lg font-medium tracking-[-0.01em] text-espresso group-hover:text-rose transition-colors">
                {item.q}
              </span>
              <span className="shrink-0 text-espresso-soft group-hover:text-espresso transition-colors">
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
                <p className="text-sm sm:text-[15px] text-espresso-soft leading-relaxed max-w-2xl">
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
