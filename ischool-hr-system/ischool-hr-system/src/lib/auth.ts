"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./db";
import { UserRole } from "@prisma/client";
import { cache } from "react";

const secretKey = process.env.NEXTAUTH_SECRET;
const key = new TextEncoder().encode(secretKey);

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isApproved: boolean;
}

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    clockTolerance: 60,
  });
  return payload;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function createSession(user: SessionUser) {
  const token = await encrypt({
    user,
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return token;
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;

  if (!session) return null;

  try {
    const payload = await decrypt(session);
    if (payload.expires && new Date(payload.expires) < new Date()) {
      return null;
    }
    return payload.user as SessionUser;
  } catch {
    return null;
  }
});

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(roles: UserRole[]) {
  const session = await requireAuth();
  if (!roles.includes(session.role)) {
    redirect("/unauthorized");
  }
  return session;
}

export async function requireAdmin() {
  return requireRole([UserRole.ADMIN]);
}

export async function requireHrOrAdmin() {
  return requireRole([UserRole.ADMIN, UserRole.HR_STAFF]);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.password) {
    throw new Error("Invalid credentials");
  }

  if (!user.isApproved) {
    throw new Error("Account pending approval. Please contact administrator.");
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    throw new Error("Invalid credentials");
  }

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isApproved: user.isApproved,
  };

  await createSession(sessionUser);
  return sessionUser;
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: UserRole.PENDING,
      isApproved: false,
    },
  });

  return user;
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
