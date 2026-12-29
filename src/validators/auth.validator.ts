import { Request, Response, NextFunction } from 'express';
import { HttpStatusCode } from '../types/http-status.code';

function sendBadRequest(res: Response, error: string): void {
  res.status(HttpStatusCode.BAD_REQUEST).json({ error });
}

function hasValidBody(req: Request, res: Response): boolean {
  if (!req.body || typeof req.body !== 'object') {
    sendBadRequest(res, 'Request body is required');
    return false;
  }
  return true;
}

function validateUsername(username: unknown, res: Response, checkLength: boolean): boolean {
  if (typeof username !== 'string' || !username.trim()) {
    sendBadRequest(res, 'Username must be a non-empty string');
    return false;
  }

  if (username !== username.toLowerCase()) {
    sendBadRequest(res, 'Username must be lowercase');
    return false;
  }

  if (checkLength) {
    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      sendBadRequest(res, 'Username must be between 3 and 50 characters');
      return false;
    }
  }

  return true;
}

function validatePassword(password: unknown, res: Response, checkLength: boolean): boolean {
  if (typeof password !== 'string' || !password) {
    sendBadRequest(res, 'Password must be a non-empty string');
    return false;
  }

  if (checkLength) {
    if (password.length < 6 || password.length > 128) {
      sendBadRequest(res, 'Password must be between 6 and 128 characters');
      return false;
    }
  }

  return true;
}

export function validateRegister(req: Request, res: Response, next: NextFunction): void {
  if (!hasValidBody(req, res)) return;

  const { username, password } = req.body;

  if (!validateUsername(username, res, true)) return;
  if (!validatePassword(password, res, true)) return;

  next();
}

export function validateLogin(req: Request, res: Response, next: NextFunction): void {
  if (!hasValidBody(req, res)) return;

  const { username, password } = req.body;

  if (!validateUsername(username, res, false)) return;
  if (!validatePassword(password, res, false)) return;

  next();
}

export function validateRefresh(req: Request, res: Response, next: NextFunction): void {
  if (!hasValidBody(req, res)) return;

  const { refreshToken } = req.body;

  if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
    sendBadRequest(res, 'Refresh token is required');
    return;
  }

  next();
}
