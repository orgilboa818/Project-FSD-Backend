import request from 'supertest';
import app from '../app';
import { HttpStatusCode } from '../types/http-status.code';
import { beforeAll, afterAll, beforeEach, describe, it, expect, jest } from '@jest/globals';

let mockUsers: any[] = [];

jest.mock('../models/user.model', () => {
  class MockUser {
    id: string;
    _id: string;
    username: string;
    passwordHash: string;
    avatarUrl?: string;

    constructor(data: any) {
      this.id = data._id || 'mock-id-' + Math.random();
      this._id = this.id;
      this.username = data.username;
      this.passwordHash = data.passwordHash;
      this.avatarUrl = data.avatarUrl;
    }

    async save() {
      mockUsers.push(this);
      return this;
    }

    static findOne(query: any) {
      const user =
        mockUsers.find((u) => {
          if (query.username && u.username === query.username) return true;
          return false;
        }) || null;
      return { select: async () => user, exec: async () => user, then: (resolve: any) => resolve(user) };
    }

    static findById(id: string) {
      const user = mockUsers.find((u) => u.id === id || u._id === id) || null;
      return { select: async () => user, exec: async () => user, then: (resolve: any) => resolve(user) };
    }

    static findByIdAndUpdate(id: string, updates: any) {
      const user = mockUsers.find((u) => u.id === id || u._id === id);
      if (user) Object.assign(user, updates);
      return { select: async () => user, exec: async () => user, then: (resolve: any) => resolve(user) };
    }

    static async deleteMany() {
      mockUsers = [];
      return { deletedCount: 0 };
    }
  }
  return { User: MockUser };
});

let server: any;
beforeAll(() => {
  server = app.listen(0);
});
afterAll(() => {
  if (server) server.close();
});
beforeEach(() => {
  mockUsers = [];
});

describe('Auth & User API Tests', () => {
  it('should register a new user', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'johndoe', password: 'password123' })
      .expect(HttpStatusCode.CREATED);
    expect(res.body.user.username).toBe('johndoe');
    expect(res.body.tokens.accessToken).toBeDefined();
    expect(res.body.tokens.refreshToken).toBeDefined();
  });

  it('should prevent duplicate registration', async () => {
    await request(server)
      .post('/api/auth/register')
      .send({ username: 'johndoe', password: 'password123' })
      .expect(HttpStatusCode.CREATED);

    await request(server)
      .post('/api/auth/register')
      .send({ username: 'johndoe', password: 'password123' })
      .expect(HttpStatusCode.CONFLICT);
  });

  it('should login successfully', async () => {
    await request(server)
      .post('/api/auth/register')
      .send({ username: 'janedoe', password: 'secretpassword' })
      .expect(HttpStatusCode.CREATED);

    const res = await request(server)
      .post('/api/auth/login')
      .send({ username: 'janedoe', password: 'secretpassword' })
      .expect(HttpStatusCode.OK);
    expect(res.body.tokens.accessToken).toBeDefined();
    expect(res.body.tokens.refreshToken).toBeDefined();
  });

  it('should refresh access token', async () => {
    const regRes = await request(server)
      .post('/api/auth/register')
      .send({ username: 'refreshuser', password: 'password123' })
      .expect(HttpStatusCode.CREATED);

    const res = await request(server)
      .post('/api/auth/refresh')
      .send({ refreshToken: regRes.body.tokens.refreshToken })
      .expect(HttpStatusCode.OK);
    expect(res.body.accessToken).toBeDefined();
  });

  it('should get current user profile when authenticated', async () => {
    const regRes = await request(server)
      .post('/api/auth/register')
      .send({ username: 'janedoe', password: 'secretpassword' })
      .expect(HttpStatusCode.CREATED);

    const token = regRes.body.tokens.accessToken;

    const meRes = await request(server)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatusCode.OK);
    expect(meRes.body.username).toBe('janedoe');
  });

  it('should update user profile', async () => {
    const regRes = await request(server)
      .post('/api/auth/register')
      .send({ username: 'janedoe', password: 'secretpassword' })
      .expect(HttpStatusCode.CREATED);

    const token = regRes.body.tokens.accessToken;

    const updateRes = await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ username: 'jane_updated' })
      .expect(HttpStatusCode.OK);
    expect(updateRes.body.username).toBe('jane_updated');
  });

  describe('POST /api/auth/logout', () => {
    it('should log out and revoke the refresh token', async () => {
      const regRes = await request(server)
        .post('/api/auth/register')
        .send({ username: 'logoutuser', password: 'secretpassword' })
        .expect(HttpStatusCode.CREATED);

      const { refreshToken } = regRes.body.tokens;

      const logoutRes = await request(server)
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(HttpStatusCode.OK);
      expect(logoutRes.body.message).toBe('Logged out successfully');

      await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(HttpStatusCode.UNAUTHORIZED);
    });

    it('should return 400 when refreshToken is missing', async () => {
      await request(server)
        .post('/api/auth/logout')
        .send({})
        .expect(HttpStatusCode.BAD_REQUEST);
    });
  });
});
