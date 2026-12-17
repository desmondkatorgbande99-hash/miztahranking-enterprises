import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

export interface AdminTokenPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'DIVISION_MANAGER';
  divisionId: string | null;
}

export interface AuthenticatedRequest extends Request {
  admin?: AuthenticatedAdmin;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'replace_with_a_long_random_secret') {
    throw new Error('JWT_SECRET is missing or insecurely configured.');
  }
  return secret;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const payload = jwt.verify(token, getJwtSecret()) as AdminTokenPayload;
    const user = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        divisionId: true,
      },
    });
    if (!user) {
      return res.status(401).json({ message: 'Session is no longer valid' });
    }
    req.admin = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'DIVISION_MANAGER' ? 'DIVISION_MANAGER' : 'SUPER_ADMIN',
      divisionId: user.divisionId,
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

export function requireSuperAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (req.admin?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      message: 'Super Administrator access is required for this action',
    });
  }
  return next();
}
