import request from 'supertest';
import app from '../app';
import { HttpStatusCode } from '../types/http-status.code';
import bcrypt from 'bcrypt';
import {beforeAll, afterAll, beforeEach, describe, it, expect, jest} from '@jest/globals';

let mockUsers: any[] = [];

jest.mock('../models/user.model', () => {
  class MockUser {
    id: string;
    _id: string;
    username: string;
    email: string;
    password?: string;
    avatarUrl?: string;

    constructor(data: any) {
      this.id = data._id || 'mock-id-' + Math.random();
      this._id = this.id;
      this.username = data.username;
      this.email = data.email;
      this.password = data.password;
      this.avatarUrl = data.avatarUrl;
    }

    async save() {
      mockUsers.push(this);
      return this;
    }

    static findOne(query: any) {
      const user = mockUsers.find(u => {
        if (query.email && u.email === query.email) return true;
        if (query.username && u.username === query.username) return true;
        if (query.$or) {
          return query.$or.some((c: any) => (c.email && u.email === c.email) || (c.username && u.username === c.username));
        }
        return false;
      }) || null;
      return { select: async () => user, exec: async () => user, then: (resolve: any) => resolve(user) };
    }

    static findById(id: string) {
      const user = mockUsers.find(u => u.id === id || u._id === id) || null;
      return { select: async () => user, exec: async () => user, then: (resolve: any) => resolve(user) };
    }

    static findByIdAndUpdate(id: string, updates: any) {
      const user = mockUsers.find(u => u.id === id || u._id === id);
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
beforeAll(() => { server = app.listen(0); });
afterAll(() => { if (server) server.close(); });
beforeEach(() => { mockUsers = []; });

describe('Auth & User API Tests', () => {
  it('should register a new user', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'johndoe', email: 'john@example.com', password: '123456' })
      .expect(HttpStatusCode.CREATED);
    expect(res.body.user.username).toBe('johndoe');
    expect(res.body.accessToken).toBeDefined();
  });

  it('should prevent duplicate registration', async () => {
    const hashed = await bcrypt.hash('123456', 4);
    mockUsers.push({ id: '1', _id: '1', username: 'johndoe', email: 'john@example.com', password: hashed });

    await request(server)
      .post('/api/auth/register')
      .send({ username: 'johndoe2', email: 'john@example.com', password: '123456' })
      .expect(HttpStatusCode.BAD_REQUEST);
  });

  it('should login successfully', async () => {
    const hashed = await bcrypt.hash('secret', 4);
    mockUsers.push({ id: '2', _id: '2', username: 'janedoe', email: 'jane@example.com', password: hashed });

    const res = await request(server)
      .post('/api/auth/login')
      .send({ emailOrUsername: 'jane@example.com', password: 'secret' })
      .expect(HttpStatusCode.OK);
    expect(res.body.accessToken).toBeDefined();
  });

  it('should get current user profile when authenticated', async () => {
    const hashed = await bcrypt.hash('secret', 4);
    const user = { id: 'u1', _id: 'u1', username: 'profileuser', email: 'profile@example.com', password: hashed };
    mockUsers.push(user);

    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: user.id, username: user.username }, process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret_key');

    const res = await request(server)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(HttpStatusCode.OK);
    expect(res.body.username).toBe('profileuser');
  });

  it('should update user profile', async () => {
    const hashed = await bcrypt.hash('secret', 4);
    const user = { id: 'u2', _id: 'u2', username: 'oldname', email: 'update@example.com', password: hashed };
    mockUsers.push(user);

    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: user.id, username: user.username }, process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret_key');

    const res = await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ username: 'newname' })
      .expect(HttpStatusCode.OK);
    expect(res.body.username).toBe('newname');
  });
});



