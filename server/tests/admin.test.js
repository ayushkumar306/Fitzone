import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../src/app.js';
import Membership from '../src/models/Membership.js';
import MembershipPlan from '../src/models/MembershipPlan.js';
import Payment from '../src/models/Payment.js';
import User from '../src/models/User.js';
import { seedDefaultPlans } from '../src/seed/seed.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

async function createAdminAndMember() {
  const adminPasswordHash = await bcrypt.hash('AdminPass123', 10);
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@fitzone.in',
    phone: '+91 98450 00001',
    passwordHash: adminPasswordHash,
    role: 'admin',
    isActive: true,
  });

  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'admin@fitzone.in',
    password: 'AdminPass123',
  });

  const memberReg = await request(app).post('/api/auth/register').send({
    name: 'Vikram Member',
    email: 'vikram.member@fitzone.in',
    phone: '+91 98450 99887',
    password: 'Password123',
    confirmPassword: 'Password123',
  });

  return {
    admin,
    adminToken: adminLogin.body.token,
    member: memberReg.body.user,
    memberToken: memberReg.body.token,
  };
}

describe('Admin APIs, Contact API & Audit Logging', () => {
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

  it('blocks non-admin users from accessing /api/admin/* endpoints', async () => {
    const { memberToken } = await createAdminAndMember();

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${memberToken}`);
    assert.equal(res.status, 403);
  });

  it('returns accurate dashboard stats and manages users, memberships, plans, payments, contacts, and audit logs', async () => {
    const { admin, adminToken, member } = await createAdminAndMember();
    const plan = await MembershipPlan.findOne({ slug: 'half-yearly' });

    const mem = await Membership.create({
      userId: member._id,
      planId: plan._id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      status: 'active',
    });

    await Payment.create({
      userId: member._id,
      planId: plan._id,
      membershipId: mem._id,
      amount: 4999,
      currency: 'INR',
      razorpayOrderId: 'order_test_1',
      razorpayPaymentId: 'pay_test_1',
      status: 'paid',
      verifiedAt: new Date(),
    });

    const contactSubmit = await request(app).post('/api/contact').send({
      name: 'Priya Inquiry',
      email: 'priya@example.com',
      phone: '+91 98111 22334',
      subject: 'Corporate Membership',
      message: 'Looking for 15 annual memberships for our startup team.',
    });
    assert.equal(contactSubmit.status, 201);
    const contactId = contactSubmit.body.contact._id;

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.stats.totalMembers, 1);
    assert.equal(dashRes.body.stats.activeMemberships, 1);
    assert.equal(dashRes.body.stats.revenueCollected, 4999);
    assert.equal(dashRes.body.stats.newContactsCount, 1);

    const usersRes = await request(app)
      .get('/api/admin/users?search=Vikram')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.body.users.length, 1);

    const selfDeactivate = await request(app)
      .patch(`/api/admin/users/${admin._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(selfDeactivate.status, 400);

    const deactivateMember = await request(app)
      .patch(`/api/admin/users/${member._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(deactivateMember.status, 200);
    assert.equal(deactivateMember.body.user.isActive, false);

    const memSuspend = await request(app)
      .patch(`/api/admin/memberships/${mem._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'suspended', reason: 'Admin review' });
    assert.equal(memSuspend.status, 200);
    assert.equal(memSuspend.body.membership.status, 'suspended');

    const planCreate = await request(app)
      .post('/api/admin/plans')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Quarterly',
        durationMonths: 3,
        price: 2499,
        benefits: ['Full gym access'],
      });
    assert.equal(planCreate.status, 201);
    const createdPlanId = planCreate.body.plan._id;

    const planUpdate = await request(app)
      .patch(`/api/admin/plans/${createdPlanId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 2599 });
    assert.equal(planUpdate.status, 200);
    assert.equal(planUpdate.body.plan.price, 2599);

    const paymentsRes = await request(app)
      .get('/api/admin/payments')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(paymentsRes.status, 200);
    assert.equal(paymentsRes.body.payments.length, 1);

    const contactsRes = await request(app)
      .get('/api/admin/contacts?status=new')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(contactsRes.status, 200);
    assert.equal(contactsRes.body.contacts.length, 1);

    const resolveContact = await request(app)
      .patch(`/api/admin/contacts/${contactId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'resolved' });
    assert.equal(resolveContact.status, 200);
    assert.equal(resolveContact.body.contact.status, 'resolved');

    const auditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.body.logs.length >= 5);
  });
});
