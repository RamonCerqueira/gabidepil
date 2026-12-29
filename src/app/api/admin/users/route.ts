import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const select = { id: true, name: true, email: true, role: true, active: true };
const fields = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(["ADMIN", "STAFF"]),
  active: z.boolean(),
  password: z
    .string()
    .min(12)
    .refine((p) => Buffer.byteLength(p) <= 72),
});
const error = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

export async function GET() {
  const session = await requireAdmin();
  if (!session) return error("Acesso restrito.", 403);
  const users = await withAdminRls((tx) =>
    tx.user.findMany({ select, orderBy: { name: "asc" } }),
  );
  return NextResponse.json({ users, self: session.userId });
}

async function save(req: NextRequest, editing: boolean) {
  const session = await requireAdmin();
  if (!session) return error("Acesso restrito.", 403);
  const parsed = (
    editing
      ? fields.extend({
          id: z.string().min(1),
          password: fields.shape.password.optional(),
        })
      : fields
  ).safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return error(
      "Confira nome, e-mail e senha (mínimo de 12 caracteres e máximo de 72 bytes).",
    );
  const input = parsed.data;
  const id = "id" in input ? String(input.id) : null;
  if (id === session.userId && (!input.active || input.role !== "ADMIN"))
    return error("Você não pode suspender ou rebaixar seu próprio acesso.");
  const data = {
    name: input.name,
    email: input.email,
    role: input.role,
    active: input.active,
  };
  const passwordHash = input.password
    ? await bcrypt.hash(input.password, 12)
    : undefined;
  try {
    const user = await withAdminRls(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(714430)`;
      const actor = await tx.user.findUnique({ where: { id: session.userId } });
      if (!actor?.active || actor.role !== "ADMIN") return null;
      if (id)
        return tx.user.update({
          where: { id },
          data: { ...data, passwordHash },
          select,
        });
      return tx.user.create({
        data: { ...data, passwordHash: passwordHash! },
        select,
      });
    });
    if (!user) return error("Acesso revogado.", 403);
    return NextResponse.json({ user });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return error("Este e-mail já está em uso.", 409);
    throw e;
  }
}
export const POST = (req: NextRequest) => save(req, false);
export const PATCH = (req: NextRequest) => save(req, true);
