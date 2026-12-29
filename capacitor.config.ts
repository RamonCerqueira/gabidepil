import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "br.com.gabidepil.app",
  appName: "Gabi Depil",
  webDir: "public",
  server: {
    // Em produção na VPS, o app carrega o Next.js via HTTPS (mantendo SSR, APIs e updates instantâneos)
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://gabidepil.com.br",
    cleartext: false,
  },
  backgroundColor: "#FAF6F3",
};

export default config;
