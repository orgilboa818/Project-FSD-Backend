import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { HttpStatusCode } from '../types/http-status.code';

export interface AuthPayload {
  userId: string;
  username: string;
}

declare module 'express' {
  interface Request {
    user?: AuthPayload;
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(HttpStatusCode.UNAUTHORIZED).json({ error: 'Access token missing or malformed' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(HttpStatusCode.UNAUTHORIZED).json({ error: 'Access token missing or malformed' });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret) as unknown;
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof (decoded as AuthPayload).userId !== 'string' ||
      typeof (decoded as AuthPayload).username !== 'string'
    ) {
      res.status(HttpStatusCode.UNAUTHORIZED).json({ error: 'Invalid access token payload' });
      return;
    }

    req.user = decoded as AuthPayload;
    next();
  } catch {
    res.status(HttpStatusCode.UNAUTHORIZED).json({ error: 'Invalid or expired access token' });
  }
};

export const authMiddleware = authenticateToken;
