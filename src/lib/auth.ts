import { withAdminRls } from "./prisma";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "gd_session";

function getSecret() {
  if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET)
    throw Error("Configure SESSION_SECRET");
  const secret =
    process.env.SESSION_SECRET ||
    "dev-only-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "STAFF";
}

export async function createSessionCookie(
  payload: SessionPayload & { version: number },
) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, getSecret());
    if (typeof payload.userId !== "string") return null;
    const userId = payload.userId;
    const user = await withAdminRls((tx) =>
      tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          active: true,
          updatedAt: true,
        },
      }),
    );
    if (!user?.active || user.updatedAt.getTime() !== payload.version)
      return null;
    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (session?.role !== "ADMIN") return null;
  return session;
}
