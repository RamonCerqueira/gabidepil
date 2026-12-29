import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import "./studio.css";
import { PwaRegister } from "@/components/PwaRegister";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gabi Depil | Especialista em Epilação e Cursos em Salvador",
  description:
    "Especialista no Método Espanhol, Clareamento Corporal e Íntimo, Tratamento para Foliculite e Curso Epilação VIP em Massaranduba, Salvador - BA. Agende seu horário online.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Gabi Depil | Especialista em Epilação e Cursos",
    description:
      "Mais de 6 mil atendimentos realizados em Salvador. Agende seu horário online com confirmação rápida no WhatsApp.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  themeColor: "#713b4c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-espresso antialiased">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
