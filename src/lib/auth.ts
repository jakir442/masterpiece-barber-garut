import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import type { UserRole } from "@/models/user";

const SESSION_COOKIE_NAME = "masterpiece_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const secret = process.env.AUTH_SECRET;

if (!secret || secret.length < 32) {
  throw new Error("AUTH_SECRET belum diatur atau terlalu pendek. Periksa .env.local.");
}

const secretKey = new TextEncoder().encode(secret);

export interface SessionPayload {
  userId: string;
  role: UserRole;
  branchId: string | null;
}

function isUserRole(value: unknown): value is UserRole {
  return value === "super_admin" || value === "admin" || value === "karyawan";
}

export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await new SignJWT({
    role: payload.role,
    branchId: payload.branchId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey);

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      !isUserRole(payload.role) ||
      !(payload.branchId === null || typeof payload.branchId === "string")
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role,
      branchId: payload.branchId,
    };
  } catch {
    return null;
  }
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
