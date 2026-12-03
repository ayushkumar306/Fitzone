import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import Membership from '../src/models/Membership.js';
import MembershipPlan from '../src/models/MembershipPlan.js';
import { seedDefaultPlans } from '../src/seed/seed.js';
import { addCalendarMonths } from '../src/services/membershipDateService.js';
import { activateOrScheduleMembership } from '../src/services/membershipService.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

describe('Plans, Calendar Math & Membership Lifecycle APIs', () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await seedDefaultPlans();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('calculates calendar months accurately with end-of-month clamping', () => {
    const nonLeap = addCalendarMonths('2026-01-31T00:00:00.000Z', 1);
    assert.equal(nonLeap.toISOString().slice(0, 10), '2026-02-28');

    const leap = addCalendarMonths('2024-01-31T00:00:00.000Z', 1);
    assert.equal(leap.toISOString().slice(0, 10), '2024-02-29');

    const sixMonths = addCalendarMonths('2026-08-31T00:00:00.000Z', 6);
    assert.equal(sixMonths.toISOString().slice(0, 10), '2027-02-28');
  });

  it('lists active plans and fetches plan details by id or slug', async () => {
    await MembershipPlan.create({
      name: 'Hidden Plan',
      slug: 'hidden',
      durationMonths: 3,
      price: 1999,
      isActive: false,
    });

    const listRes = await request(app).get('/api/plans');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.plans.length, 3);
    assert.deepEqual(
      listRes.body.plans.map((p) => p.slug),
      ['monthly', 'half-yearly', 'yearly'],
    );

    const bySlug = await request(app).get('/api/plans/half-yearly');
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.body.plan.price, 4999);

    const hiddenRes = await request(app).get('/api/plans/hidden');
    assert.equal(hiddenRes.status, 404);
  });

  it('handles membership status, expiry transitions, history, and overlap-safe renewal scheduling', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Member One',
      email: 'member1@fitzone.in',
      phone: '+91 98450 55667',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    const { token, user } = reg.body;

    const monthlyPlan = await MembershipPlan.findOne({ slug: 'monthly' });
    const halfYearlyPlan = await MembershipPlan.findOne({ slug: 'half-yearly' });

    await Membership.create({
      userId: user._id,
      planId: monthlyPlan._id,
      startDate: new Date('2025-01-01T00:00:00.000Z'),
      endDate: new Date('2025-02-01T00:00:00.000Z'),
      status: 'active',
    });

    const myExpiredRes = await request(app)
      .get('/api/memberships/my')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(myExpiredRes.status, 200);
    assert.equal(myExpiredRes.body.activeMembership, null);

    const now = new Date();
    const activeMem = await activateOrScheduleMembership({
      userId: user._id,
      planId: monthlyPlan._id,
      now,
    });
    assert.equal(activeMem.status, 'active');

    const renewRes = await request(app)
      .post('/api/memberships/renew')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: halfYearlyPlan._id.toString() });

    assert.equal(renewRes.status, 201);
    assert.equal(renewRes.body.membership.status, 'pending');
    assert.equal(renewRes.body.projectedStatus, 'scheduled');
    assert.equal(
      new Date(renewRes.body.membership.startDate).getTime(),
      new Date(activeMem.endDate).getTime(),
    );

    await activateOrScheduleMembership({
      userId: user._id,
      planId: halfYearlyPlan._id,
      now,
    });
    const overlapRes = await request(app)
      .post('/api/memberships/renew')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: monthlyPlan._id.toString() });
    assert.equal(overlapRes.status, 409);

    const historyRes = await request(app)
      .get('/api/memberships/history')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(historyRes.status, 200);
    assert.ok(historyRes.body.memberships.length >= 3);
    assert.equal(
      historyRes.body.memberships.some((m) => m.status === 'expired'),
      true,
    );
  });
});
