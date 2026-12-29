import Link from "next/link";
import { BrandLogo } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="studio-portal min-h-screen bg-ivory flex items-center justify-center px-4 py-12">
      <div className="soft-card rounded-3xl p-8 max-w-md w-full text-center space-y-5">
        <div className="flex justify-center">
          <BrandLogo compact />
        </div>
        <h1 className="font-display text-4xl text-espresso">
          Página não encontrada
        </h1>
        <p className="text-sm text-espresso-soft">
          O endereço que você acessou não existe ou foi alterado.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full bg-rose text-white px-6 py-3 text-sm font-semibold hover:bg-rose-dark transition"
        >
          Voltar para o início
        </Link>
      </div>
    </main>
  );
}
