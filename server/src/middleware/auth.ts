import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AdminTokenPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminTokenPayload;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'replace_with_a_long_random_secret') {
    throw new Error('JWT_SECRET is missing or insecurely configured.');
  }
  return secret;
}

export function requireAuth(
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
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}
