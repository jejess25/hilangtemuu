import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkeyhilangtemu123";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: { userId: string; email: string; role: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; email: string; role: string };
  } catch (e) {
    return null;
  }
}

export async function getAuthenticatedUser(req: NextRequest) {
  // Check Authorization header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);
    if (decoded) {
      return prisma.user.findUnique({ where: { id: decoded.userId } });
    }
  }

  // Fallback to cookie for Next.js pages/server actions
  const tokenCookie = req.cookies.get("token")?.value;
  if (tokenCookie) {
    const decoded = verifyToken(tokenCookie);
    if (decoded) {
      return prisma.user.findUnique({ where: { id: decoded.userId } });
    }
  }

  return null;
}
