import { Request, Response } from 'express';
import { User } from '../models/user.model';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { HttpStatusCode } from '../types/http-status.code';
import {
  addRefreshToken,
  removeRefreshToken,
  findUserByRefreshToken,
  removeAllRefreshTokensForUser
} from '../services/tokenStore';

// Register
export const register = async (req: Request, res: Response) => {
  const ACCESS_SECRET = process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret_key';
  const REFRESH_SECRET = process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret_key';
  const ACCESS_EXPIRES: any = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  const REFRESH_EXPIRES: any = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

  const { username, email, password } = req.body;
  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) return res.status(HttpStatusCode.BAD_REQUEST).json({ message: 'User already exists' });

  const hashed = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));
  const user = new User({ username, email, password: hashed });
  await user.save();

  const accessToken = jwt.sign({ userId: user._id, username: user.username }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
  const refreshToken = jwt.sign({ userId: user._id }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });

  addRefreshToken(refreshToken, String(user._id));

  res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: false, sameSite: 'strict' });
  res.status(HttpStatusCode.CREATED).json({
    user: { id: user._id, username: user.username, email: user.email },
    accessToken
  });
};

// Login
export const login = async (req: Request, res: Response) => {
  const ACCESS_SECRET = process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret_key';
  const REFRESH_SECRET = process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret_key';
  const ACCESS_EXPIRES: any = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  const REFRESH_EXPIRES: any = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

  const { emailOrUsername, password } = req.body;
  const user = await User.findOne({ $or: [{ email: emailOrUsername }, { username: emailOrUsername }] });
  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    return res.status(HttpStatusCode.UNAUTHORIZED).json({ message: 'Invalid credentials' });
  }

  const accessToken = jwt.sign({ userId: user._id, username: user.username }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
  const refreshToken = jwt.sign({ userId: user._id }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });

  addRefreshToken(refreshToken, String(user._id));

  res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: false, sameSite: 'strict' });
  res.status(HttpStatusCode.OK).json({
    user: { id: user._id, username: user.username, email: user.email },
    accessToken
  });
};

// Google sign-in (stub – client sends idToken)
export const google = async (req: Request, res: Response) => {
  return res.status(HttpStatusCode.NOT_IMPLEMENTED).json({ message: 'Google sign-in not implemented' });
};

// Refresh (rotate)
export const refresh = async (req: Request, res: Response) => {
  const ACCESS_SECRET = process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret_key';
  const REFRESH_SECRET = process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret_key';
  const ACCESS_EXPIRES: any = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  const REFRESH_EXPIRES: any = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(HttpStatusCode.UNAUTHORIZED).json({ message: 'Unauthorized' });

  let payload: any;
  try {
    payload = jwt.verify(refreshToken, REFRESH_SECRET);
  } catch {
    return res.status(HttpStatusCode.FORBIDDEN).json({ message: 'Invalid or expired refresh token' });
  }

  const userId = findUserByRefreshToken(refreshToken);
  if (!userId) return res.status(HttpStatusCode.FORBIDDEN).json({ message: 'Refresh token not found' });

  const user = await User.findById(userId);
  if (!user) return res.status(HttpStatusCode.NOT_FOUND).json({ message: 'User not found' });

  const newAccessToken = jwt.sign({ userId: user._id, username: user.username }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
  const newRefreshToken = jwt.sign({ userId: user._id }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });

  removeRefreshToken(refreshToken);
  addRefreshToken(newRefreshToken, String(user._id));

  res.status(HttpStatusCode.OK).json({ accessToken: newAccessToken, refresh: newRefreshToken });
};

// Logout
export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.sendStatus(HttpStatusCode.NO_CONTENT);

  const userId = findUserByRefreshToken(refreshToken);
  if (userId) removeAllRefreshTokensForUser(userId);
  removeRefreshToken(refreshToken);

  res.clearCookie('refreshToken');
  res.sendStatus(HttpStatusCode.NO_CONTENT);
};

