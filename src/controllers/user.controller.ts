import { Request, Response } from 'express';
import { User } from '../models/user.model';
import { multerUpload } from '../middlewares/upload.middleware';
import { HttpStatusCode } from '../types/http-status.code';

export const getUser = async (req: Request, res: Response) => {
  const user = await User.findById((req as any).user.userId).select('-password');
  if (!user) return res.status(HttpStatusCode.NOT_FOUND).json({ message: 'User not found' });
  res.status(HttpStatusCode.OK).json({
    id: user._id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl
  });
};

export const updateUser = [
  multerUpload.single('avatar'),
  async (req: Request, res: Response) => {
    const { username } = req.body;
    const updates: any = {};
    if (username) updates.username = username;
    if (req.file) updates.avatarUrl = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate((req as any).user.userId, updates, { new: true }).select('-password');
    res.status(HttpStatusCode.OK).json({
      id: user?._id,
      username: user?.username,
      email: user?.email,
      avatarUrl: user?.avatarUrl
    });
  }
];
