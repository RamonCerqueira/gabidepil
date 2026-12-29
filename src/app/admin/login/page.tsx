"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível entrar.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="studio-portal studio-login min-h-screen bg-ivory flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <BrandLogo />
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="soft-card rounded-3xl p-7 sm:p-8 space-y-5"
        >
          <div className="text-center space-y-1">
            <div className="w-10 h-10 rounded-full bg-rose-soft text-rose flex items-center justify-center mx-auto mb-2">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-3xl text-espresso">
              Painel Administrativo
            </h1>
            <p className="text-xs text-muted">
              Acesso exclusivo para gerenciar agenda, serviços, preços e avisos.
            </p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-espresso-soft mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gabidepil.com.br"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso-soft mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600 font-medium text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose text-white py-3 text-sm font-semibold hover:bg-rose-dark transition disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Entrar no painel
          </button>
        </form>

        <p className="text-center">
          <Link
            href="/"
            className="text-xs text-muted hover:text-espresso underline"
          >
            Voltar para o site
          </Link>
        </p>
      </div>
    </main>
  );
}
