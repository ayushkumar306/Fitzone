import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { setRazorpayClientForTest } from '../src/config/razorpay.js';
import Membership from '../src/models/Membership.js';
import MembershipPlan from '../src/models/MembershipPlan.js';
import Payment from '../src/models/Payment.js';
import User from '../src/models/User.js';
import { seedDefaultPlans } from '../src/seed/seed.js';
import { clearTestDB, setupTestDB, teardownTestDB } from './setup.js';

const TEST_KEY_ID = 'rzp_test_fitzone_demo';
const TEST_KEY_SECRET = 'test_secret_key_for_hmac_verification';
const TEST_WEBHOOK_SECRET = 'test_webhook_secret_for_raw_body';

let orderCounter = 100;

function signCheckout(orderId, paymentId) {
  return crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function signWebhook(rawBodyString) {
  return crypto
    .createHmac('sha256', TEST_WEBHOOK_SECRET)
    .update(Buffer.from(rawBodyString, 'utf8'))
    .digest('hex');
}

async function registerMember(email = 'buyer@fitzone.in') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test Buyer',
    email,
    phone: '+91 98450 12345',
    password: 'Password123',
    confirmPassword: 'Password123',
  });
  return { token: res.body.token, user: res.body.user };
}

async function createAdminToken() {
  const hash = await bcrypt.hash('AdminPass123', 10);
  await User.create({
    name: 'Admin',
    email: 'admin@fitzone.in',
    phone: '+91 98450 00001',
    passwordHash: hash,
    role: 'admin',
    isActive: true,
  });
  const login = await request(app).post('/api/auth/login').send({
    email: 'admin@fitzone.in',
    password: 'AdminPass123',
  });
  return login.body.token;
}

describe('Razorpay Payment Integration (Test Mode)', () => {
  before(async () => {
    await setupTestDB();
    env.razorpay.keyId = TEST_KEY_ID;
    env.razorpay.keySecret = TEST_KEY_SECRET;
    env.razorpay.webhookSecret = TEST_WEBHOOK_SECRET;
    setRazorpayClientForTest({
      orders: {
        create: async ({ amount, currency, receipt }) => {
          orderCounter += 1;
          return {
            id: `order_RZP_${orderCounter}`,
            amount,
            currency,
            receipt,
            status: 'created',
          };
        },
      },
    });
  });

  beforeEach(async () => {
    await clearTestDB();
    await seedDefaultPlans();
  });

  after(async () => {
    setRazorpayClientForTest(null);
    await teardownTestDB();
  });

  it('1 & 9. Creates order using DB price (ignoring client amount) and activates membership on valid signature', async () => {
    const { token, user } = await registerMember();
    const plan = await MembershipPlan.findOne({ slug: 'half-yearly' });

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: plan._id.toString(), amount: 1 });

    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.amount, 499900);
    assert.equal(orderRes.body.order.amountInr, 4999);
    assert.equal(orderRes.body.order.keyId, TEST_KEY_ID);

    const orderId = orderRes.body.order.orderId;
    const paymentId = 'pay_RZP_valid_1';
    const signature = signCheckout(orderId, paymentId);

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      });

    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.alreadyProcessed, false);
    assert.equal(verifyRes.body.payment.status, 'paid');
    assert.equal(verifyRes.body.payment.verificationStatus, 'verified');
    assert.equal(verifyRes.body.membership.status, 'active');
    assert.equal(String(verifyRes.body.membership.userId), String(user._id));
    assert.equal(
      String(verifyRes.body.payment.membershipId),
      String(verifyRes.body.membership._id),
    );
  });

  it('2 & 3. Records failed payment and keeps cancelled/unverified checkout inactive', async () => {
    const { token } = await registerMember();
    const monthly = await MembershipPlan.findOne({ slug: 'monthly' });

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: monthly._id.toString() });

    const orderId = orderRes.body.order.orderId;

    // Cancelled checkout: order remains pending and 0 memberships exist
    let memCount = await Membership.countDocuments();
    assert.equal(memCount, 0);

    // Failed payment
    const failRes = await request(app)
      .post('/api/payments/mark-failed')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: 'pay_RZP_failed_1',
        reason: 'BANK_GATEWAY_TIMEOUT',
      });

    assert.equal(failRes.status, 200);
    assert.equal(failRes.body.payment.status, 'failed');
    assert.equal(failRes.body.payment.verificationStatus, 'failed');

    memCount = await Membership.countDocuments();
    assert.equal(memCount, 0);
  });

  it('4. Rejects invalid signature and enforces user ownership on /verify', async () => {
    const userA = await registerMember('usera@fitzone.in');
    const userB = await registerMember('userb@fitzone.in');
    const plan = await MembershipPlan.findOne({ slug: 'monthly' });

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ planId: plan._id.toString() });

    const orderId = orderRes.body.order.orderId;

    // Ownership check
    const wrongOwner = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: 'pay_RZP_owner_test',
        razorpay_signature: signCheckout(orderId, 'pay_RZP_owner_test'),
      });
    assert.equal(wrongOwner.status, 403);

    // Invalid signature check
    const badSig = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: 'pay_RZP_bad_sig',
        razorpay_signature: 'tampered_signature_value',
      });
    assert.equal(badSig.status, 400);

    const memCount = await Membership.countDocuments();
    assert.equal(memCount, 0);
  });

  it('5. Handles duplicate /verify requests idempotently without creating duplicate memberships', async () => {
    const { token } = await registerMember();
    const plan = await MembershipPlan.findOne({ slug: 'monthly' });

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: plan._id.toString() });

    const orderId = orderRes.body.order.orderId;
    const paymentId = 'pay_RZP_dup_verify';
    const signature = signCheckout(orderId, paymentId);

    const first = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      });
    assert.equal(first.status, 200);
    assert.equal(first.body.alreadyProcessed, false);

    const second = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      });
    assert.equal(second.status, 200);
    assert.equal(second.body.alreadyProcessed, true);

    const memCount = await Membership.countDocuments();
    assert.equal(memCount, 1);
  });

  it('6, 7 & 8. Verifies webhook signature, handles duplicate & interrupted payments and out-of-order events safely', async () => {
    const { token } = await registerMember();
    const plan = await MembershipPlan.findOne({ slug: 'yearly' });

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: plan._id.toString() });

    const orderId = orderRes.body.order.orderId;

    // 7. Invalid webhook signature
    const capturedPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_RZP_wh_1',
            order_id: orderId,
            amount: 899900,
            currency: 'INR',
          },
        },
      },
    });

    const badWebhook = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'invalid_webhook_sig')
      .send(capturedPayload);
    assert.equal(badWebhook.status, 400);
    assert.equal(await Membership.countDocuments(), 0);

    // 8. Interrupted checkout settled by valid payment.captured webhook
    const validSig = signWebhook(capturedPayload);
    const wh1 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .send(capturedPayload);
    assert.equal(wh1.status, 200);
    assert.equal(wh1.body.processed, true);
    assert.equal(wh1.body.alreadyProcessed, false);
    assert.equal(await Membership.countDocuments(), 1);

    // 6. Duplicate webhook delivery
    const wh2 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .send(capturedPayload);
    assert.equal(wh2.status, 200);
    assert.equal(wh2.body.alreadyProcessed, true);
    assert.equal(await Membership.countDocuments(), 1);

    // 8b. Out-of-order payment.failed webhook arriving after payment.captured must be ignored
    const failedPayload = JSON.stringify({
      event: 'payment.failed',
      payload: {
        payment: {
          entity: {
            id: 'pay_RZP_wh_1',
            order_id: orderId,
            error_code: 'BAD_REQUEST_ERROR',
          },
        },
      },
    });
    const outOfOrder = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', signWebhook(failedPayload))
      .send(failedPayload);
    assert.equal(outOfOrder.status, 200);
    assert.equal(outOfOrder.body.ignored, true);
    assert.equal(outOfOrder.body.reason, 'ALREADY_PAID');

    const dbPayment = await Payment.findOne({ razorpayOrderId: orderId });
    assert.equal(dbPayment.status, 'paid');
  });

  it('10, 11 & 12. Handles membership renewal, member payment history, and admin payment records + verified revenue', async () => {
    const adminToken = await createAdminToken();
    const { token } = await registerMember();
    const monthly = await MembershipPlan.findOne({ slug: 'monthly' });
    const halfYearly = await MembershipPlan.findOne({ slug: 'half-yearly' });

    // Initial purchase (Monthly ₹999)
    const order1 = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: monthly._id.toString() });

    const verify1 = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: order1.body.order.orderId,
        razorpay_payment_id: 'pay_RZP_initial_1',
        razorpay_signature: signCheckout(order1.body.order.orderId, 'pay_RZP_initial_1'),
      });
    assert.equal(verify1.body.membership.status, 'active');

    // Renewal purchase while active (Half-Yearly ₹4,999 -> scheduled)
    const order2 = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: halfYearly._id.toString() });

    const verify2 = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        razorpay_order_id: order2.body.order.orderId,
        razorpay_payment_id: 'pay_RZP_renew_2',
        razorpay_signature: signCheckout(order2.body.order.orderId, 'pay_RZP_renew_2'),
      });
    assert.equal(verify2.body.membership.status, 'scheduled');
    assert.equal(
      new Date(verify2.body.membership.startDate).getTime(),
      new Date(verify1.body.membership.endDate).getTime(),
    );

    // Overlapping renewal attempt while scheduled renewal already exists must be blocked (409)
    const overlapAttempt = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: monthly._id.toString() });
    assert.equal(overlapAttempt.status, 409);

    // Failed order from another member (must NOT count toward admin revenue)
    const buyer2 = await registerMember('buyer2@fitzone.in');
    const order3 = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${buyer2.token}`)
      .send({ planId: monthly._id.toString() });
    assert.equal(order3.status, 201);
    await request(app)
      .post('/api/payments/mark-failed')
      .set('Authorization', `Bearer ${buyer2.token}`)
      .send({
        razorpay_order_id: order3.body.order.orderId,
        reason: 'USER_CANCELLED',
      });

    // 11. Member payment history (buyer 1 has 2 payments)
    const myPayments = await request(app)
      .get('/api/payments/my')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(myPayments.status, 200);
    assert.equal(myPayments.body.payments.length, 2);

    // 12. Admin payment records & verified revenue (999 + 4999 = 5998)
    const adminPayments = await request(app)
      .get('/api/admin/payments')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminPayments.status, 200);
    assert.equal(adminPayments.body.payments.length, 3);

    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.stats.revenueCollected, 5998);
  });
});
