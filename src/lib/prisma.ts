import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    transactionOptions: { timeout: 15000, maxWait: 5000 },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Executa operações administrativas dentro de uma transação com contexto RLS `app.role = 'ADMIN'`.
 * Útil quando a VPS usa uma role PostgreSQL não-superuser com Row Level Security ativado.
 */
export async function withAdminRls<T>(
  fn: (tx: Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.role', 'ADMIN', true)`;
    return fn(tx);
  });
}
