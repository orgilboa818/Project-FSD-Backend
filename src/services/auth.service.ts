import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, IUser } from '../models/user.model';
import { config } from '../config/env';
import { addRefreshToken, removeRefreshToken, findUserByRefreshToken } from './tokenStore';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: {
    id: string;
    username: string;
  };
  tokens: TokenPair;
}

export class AuthService {
  static async register(username: string, password: string): Promise<AuthResult> {
    try {
      const trimmedUsername = username.trim().toLowerCase();
      const existing = await User.findOne({ username: trimmedUsername });
      if (existing) {
        throw new Error('Username already exists');
      }

      // Pre-hash password with HMAC-SHA256 using the pepper per salt-pepper-auth standard
      const peppered = crypto.createHmac('sha256', config.passwordPepper).update(password).digest('hex');
      const passwordHash = await bcrypt.hash(peppered, 10);

      const user = new User({
        username: trimmedUsername,
        passwordHash,
      });

      await user.save();

      const tokens = this.generateTokens(user);

      return {
        user: {
          id: user._id.toString(),
          username: user.username,
        },
        tokens,
      };
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'code' in error && (error as { code?: number }).code === 11000) {
        throw new Error('Username already exists');
      }
      throw error;
    }
  }

  static async login(username: string, password: string): Promise<AuthResult> {
    const trimmedUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: trimmedUsername });
    if (!user) {
      throw new Error('Invalid username or password');
    }

    // Pre-hash password with HMAC-SHA256 using the pepper per salt-pepper-auth standard
    const peppered = crypto.createHmac('sha256', config.passwordPepper).update(password).digest('hex');
    const isMatch = await bcrypt.compare(peppered, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid username or password');
    }

    const tokens = this.generateTokens(user);

    return {
      user: {
        id: user._id.toString(),
        username: user.username,
      },
      tokens,
    };
  }

  static async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    let decoded: unknown;
    try {
      decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    } catch {
      throw new Error('Invalid or expired refresh token');
    }

    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof (decoded as { userId?: unknown }).userId !== 'string'
    ) {
      throw new Error('Invalid or expired refresh token');
    }

    const userId = (decoded as { userId: string }).userId;
    const storedUserId = findUserByRefreshToken(refreshToken);
    if (!storedUserId || storedUserId !== userId) {
      throw new Error('Invalid or expired refresh token');
    }

    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('Invalid or expired refresh token');
      }

      const tokens = this.generateTokens(user);
      return { accessToken: tokens.accessToken };
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'Invalid or expired refresh token') {
        throw error;
      }
      throw new Error('Invalid or expired refresh token');
    }
  }

  static async logout(refreshToken: string): Promise<void> {
    removeRefreshToken(refreshToken);
  }

  private static generateTokens(user: IUser): TokenPair {
    const accessToken = jwt.sign(
      { userId: user._id.toString(), username: user.username },
      config.jwtAccessSecret,
      { expiresIn: config.jwtAccessExpiry as jwt.SignOptions['expiresIn'] }
    );

    const refreshToken = jwt.sign(
      { userId: user._id.toString() },
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshExpiry as jwt.SignOptions['expiresIn'] }
    );

    addRefreshToken(refreshToken, user._id.toString());

    return { accessToken, refreshToken };
  }
}
