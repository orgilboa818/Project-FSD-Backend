import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { HttpStatusCode } from '../types/http-status.code';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body;
      const result = await AuthService.register(username, password);
      res.status(HttpStatusCode.CREATED).json({
        message: 'User registered successfully',
        ...result,
      });
    } catch (error: unknown) {
      const err = error as Error;
      if (err.message === 'Username already exists') {
        res.status(HttpStatusCode.CONFLICT).json({ error: err.message });
        return;
      }
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body;
      const result = await AuthService.login(username, password);
      res.status(HttpStatusCode.OK).json({
        message: 'Login successful',
        ...result,
      });
    } catch (error: unknown) {
      const err = error as Error;
      if (err.message === 'Invalid username or password') {
        res.status(HttpStatusCode.UNAUTHORIZED).json({ error: err.message });
        return;
      }
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      const result = await AuthService.refreshAccessToken(refreshToken);
      res.status(HttpStatusCode.OK).json({
        message: 'Token refreshed successfully',
        ...result,
      });
    } catch (error: unknown) {
      const err = error as Error;
      if (err.message === 'Invalid or expired refresh token') {
        res.status(HttpStatusCode.UNAUTHORIZED).json({ error: err.message });
        return;
      }
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      await AuthService.logout(refreshToken);
      res.status(HttpStatusCode.OK).json({
        message: 'Logged out successfully',
      });
    } catch (error: unknown) {
      next(error);
    }
  }
}
