import { z } from "zod";
import { defaults, fields, Field, Editorial } from "./editorial";
import { prisma } from "./prisma";

const required = z.string().trim().min(1).max(1200);
export const photoPath = z
  .string()
  .regex(/^\/(images|api\/uploads)\/[a-zA-Z0-9_-]+\.(png|webp|jpe?g)$/i);
export const editorialSchema = z.object({
  copy: z.object(
    Object.fromEntries(
      Object.keys(fields).map((key) => [
        key,
        key.endsWith("Photo") ? photoPath : required,
      ]),
    ) as Record<Field, z.ZodString>,
  ),
  treatments: z
    .array(
      z.object({
        index: z.string().max(4),
        title: required,
        tag: required,
        desc: required,
        href: z.enum(["#agendamento", "#clareamento", "#contato"]),
      }),
    )
    .min(1)
    .max(30),
  faq: z
    .array(z.object({ q: required, a: required }))
    .min(1)
    .max(40),
});

export async function getEditorial(): Promise<Editorial> {
  try {
    const row = await prisma.siteContent.findUnique({
      where: { id: "default" },
    });
    const parsed = editorialSchema.safeParse(row?.content);
    return parsed.success ? parsed.data : defaults;
  } catch {
    return defaults;
  }
}
