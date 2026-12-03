import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

describe('Health, Security & Authentication APIs', () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('GET /api/health returns connected status and Helmet headers', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.db, 'connected');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
  });

  it('registers a user, hashes password, ignores role escalation, and rejects duplicates', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Arjun Mehta',
      email: 'arjun@fitzone.in',
      phone: '+91 98450 11223',
      password: 'Password123',
      confirmPassword: 'Password123',
      role: 'admin',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'user');
    assert.equal(res.body.user.passwordHash, undefined);

    const dbUser = await User.findOne({ email: 'arjun@fitzone.in' }).select('+passwordHash');
    assert.notEqual(dbUser.passwordHash, 'Password123');
    assert.equal(dbUser.passwordHash.startsWith('$2'), true);

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Arjun Clone',
      email: 'arjun@fitzone.in',
      phone: '+91 98450 11223',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    assert.equal(dupRes.status, 409);
  });

  it('rejects weak passwords and mismatched confirmPassword', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak Pass',
      email: 'weak@fitzone.in',
      phone: '+91 98450 11223',
      password: 'short',
      confirmPassword: 'different',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('logs in, fetches /me, handles invalid/missing tokens, and logs out', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Neha Sharma',
      email: 'neha@fitzone.in',
      phone: '+91 98450 22334',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'neha@fitzone.in',
      password: 'WrongPassword1',
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'neha@fitzone.in',
      password: 'Password123',
    });
    assert.equal(loginRes.status, 200);
    const { token } = loginRes.body;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'neha@fitzone.in');

    const unauthMe = await request(app).get('/api/auth/me');
    assert.equal(unauthMe.status, 401);

    const badTokenMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badTokenMe.status, 401);

    const logoutRes = await request(app).post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);
    assert.ok(logoutRes.headers['set-cookie'][0].includes('fitzone_token=;'));
  });

  it('blocks deactivated users and sanitizes NoSQL injection attempts', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Blocked User',
      email: 'blocked@fitzone.in',
      phone: '+91 98450 33445',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    await User.findByIdAndUpdate(reg.body.user._id, { isActive: false });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'blocked@fitzone.in',
      password: 'Password123',
    });
    assert.equal(loginRes.status, 403);

    const injectionRes = await request(app).post('/api/auth/login').send({
      email: { $ne: '' },
      password: 'Password123',
    });
    assert.equal(injectionRes.status, 400);
  });

  it('completes forgot-password and reset-password token flow', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Reset User',
      email: 'reset@fitzone.in',
      phone: '+91 98450 44556',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'reset@fitzone.in' });
    assert.equal(forgotRes.status, 200);

    const rawToken = 'abcdef1234567890abcdef1234567890';
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await User.findOneAndUpdate(
      { email: 'reset@fitzone.in' },
      {
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    );

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    });
    assert.equal(resetRes.status, 200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'reset@fitzone.in',
      password: 'NewPassword123',
    });
    assert.equal(loginNew.status, 200);
  });
});
