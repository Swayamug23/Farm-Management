import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { type User } from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "fallback_secret_for_development";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: { id: string; role: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): { id: string; role: string } {
  return jwt.verify(token, JWT_SECRET) as { id: string; role: string };
}

export async function getUserFromAuthHeader(authHeader: string | null): Promise<User | null> {
  if (!authHeader) return null;
  
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") return null;
  
  const token = parts[1];
  try {
    const decoded = verifyToken(token);
    const user = await storage.getUser(decoded.id);
    return user || null;
  } catch (e) {
    return null;
  }
}

export function requireAuth(roles?: string[]) {
  return async (req: Request) => {
    const authHeader = req.headers.get("authorization");
    const user = await getUserFromAuthHeader(authHeader);
    
    if (!user) {
      throw new Error("Unauthorized");
    }
    
    if (roles && !roles.includes(user.role)) {
      throw new Error("Forbidden");
    }
    
    return user;
  };
}
