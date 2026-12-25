// Simple in-memory store: refreshToken -> userId
const refreshTokenStore = new Map<string, string>();

export const addRefreshToken = (refreshToken: string, userId: string) => {
  refreshTokenStore.set(refreshToken, userId);
};

export const removeRefreshToken = (refreshToken: string) => {
  refreshTokenStore.delete(refreshToken);
};

export const findUserByRefreshToken = (refreshToken: string): string | undefined => {
  return refreshTokenStore.get(refreshToken);
};

export const removeAllRefreshTokensForUser = (userId: string) => {
  for (const [token, id] of refreshTokenStore.entries()) {
    if (id === userId) refreshTokenStore.delete(token);
  }
};
