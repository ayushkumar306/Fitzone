import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import env from '../config/env.js';
import logger from '../config/logger.js';
import MembershipPlan from '../models/MembershipPlan.js';
import User from '../models/User.js';

export const DEFAULT_PLANS = [
  {
    name: 'Monthly',
    slug: 'monthly',
    durationMonths: 1,
    price: 999,
    currency: 'INR',
    isPopular: false,
    isActive: true,
    benefits: [
      'Full gym floor & free weights access',
      'Cardio & functional turf zone',
      'Locker room & shower access',
    ],
  },
  {
    name: 'Half-Yearly',
    slug: 'half-yearly',
    durationMonths: 6,
    price: 4999,
    currency: 'INR',
    isPopular: true,
    isActive: true,
    benefits: [
      'Everything in Monthly plan',
      '2 Personal Trainer assessment sessions',
      'Progress check-ins every 60 days',
      'Priority peak-hour floor access',
    ],
  },
  {
    name: 'Yearly',
    slug: 'yearly',
    durationMonths: 12,
    price: 8999,
    currency: 'INR',
    isPopular: false,
    isActive: true,
    benefits: [
      'Everything in Half-Yearly plan',
      '4 Guest passes per quarter',
      'Dedicated locker & towel service',
      'Priority booking for floor conditioning',
    ],
  },
];

export async function seedDefaultPlans() {
  for (const plan of DEFAULT_PLANS) {
    await MembershipPlan.updateOne(
      { slug: plan.slug },
      { $setOnInsert: plan },
      { upsert: true },
    );
  }
}

export async function seedAdminUser() {
  const { name, email, phone, password } = env.adminSeed;
  if (!password) {
    logger.warn('ADMIN_PASSWORD not set; skipping admin user seed');
    return null;
  }
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return existing;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  return User.create({
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    role: 'admin',
    isActive: true,
  });
}

async function runSeed() {
  try {
    await connectDB();
    await seedDefaultPlans();
    await seedAdminUser();
    logger.info('Seed completed successfully');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    logger.error('Seed failed', { error: err.message });
    await disconnectDB();
    process.exit(1);
  }
}

const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/src/seed/seed.js');

if (isDirectRun) {
  runSeed();
}
