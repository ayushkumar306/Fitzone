export const STITCH_IMAGES = {
  hero: '/images/hero-gym.jpg',
  about: '/images/about-ropes.jpg',
  authBg: '/images/hero-gym.jpg',
  memberAvatar: '/images/trainer-vikram.jpg',
};

export const CLUB_STATS = [
  { value: '18+', label: 'Certified Trainers', highlight: true },
  { value: '120+', label: 'Pro Machines', highlight: false },
  { value: '2,400+', label: 'Active Members', highlight: false },
  { value: '10 Yrs', label: 'Coaching Legacy', highlight: false },
];

export const PROGRAMS = [
  {
    id: 'strength',
    title: 'Strength Training',
    description:
      'Master compound barbell lifts—squat, bench, deadlift, and overhead press—on calibrated competition racks.',
    image: '/images/program-strength.svg',
  },
  {
    id: 'muscle-building',
    title: 'Muscle Building',
    description:
      'Targeted hypertrophy splits with plate-loaded machines, cables, and progressive volume tracking.',
    image: '/images/program-muscle.jpg',
  },
  {
    id: 'weight-loss',
    title: 'Weight Loss',
    description:
      'High-output metabolic conditioning circuits combined with sustainable body-recomposition guidance.',
    image: '/images/program-weight-loss.svg',
  },
  {
    id: 'cardio',
    title: 'Cardio Training',
    description:
      'Build aerobic capacity and VO2 max on curved sprint treadmills, Concept2 rowers, and assault bikes.',
    image: '/images/program-cardio.svg',
  },
  {
    id: 'functional',
    title: 'Functional Training',
    description:
      'Explosive turf sleds, kettlebell complexes, and rig work built for real-world speed and agility.',
    image: '/images/program-functional.svg',
  },
  {
    id: 'personal-training',
    title: 'Personal Training',
    description:
      'Dedicated 1-on-1 programming, movement screening, and weekly check-ins tailored to your schedule.',
    image: '/images/program-personal-training.svg',
  },
];

export const TRAINERS = [
  {
    id: 'vikram',
    name: 'Vikram Rathore',
    specialty: 'Strength & Powerlifting',
    experience: '9 Years Experience • CSCS Certified',
    description:
      'Former national powerlifting medalist coaching raw barbell mechanics and maximal strength cycles.',
    image: '/images/trainer-vikram.jpg',
  },
  {
    id: 'ananya',
    name: 'Ananya Deshmukh',
    specialty: 'HIIT & Functional Conditioning',
    experience: '7 Years Experience • ACE Performance',
    description:
      'Specializes in metabolic conditioning, athletic agility, and sustainable body-recomposition blocks.',
    image: '/images/trainer-ananya.jpg',
  },
  {
    id: 'rohan',
    name: 'Rohan Kulkarni',
    specialty: 'Hypertrophy & Mobility',
    experience: '11 Years Experience • NASM Master',
    description:
      'Combines joint-friendly hypertrophy programming with mobility restoration for long-term resilience.',
    image: '/images/trainer-rohan.jpg',
  },
];

export const FACILITIES = [
  {
    icon: 'precision_manufacturing',
    title: 'Pro Equipment',
    description: 'Biomechanically calibrated pin and plate-loaded machines.',
  },
  {
    icon: 'fitness_center',
    title: 'Free Weights',
    description: 'Olympic barbells, urethane plates, and dumbbells to 60 kg.',
  },
  {
    icon: 'directions_run',
    title: 'Cardio Machines',
    description: 'Curved treadmills, Concept2 rowers, and stair climbers.',
  },
  {
    icon: 'sprint',
    title: 'Turf Zone',
    description: '30-meter sprint track, prowler sleds, and plyo rigs.',
  },
  {
    icon: 'lock',
    title: 'Locker Facilities',
    description: 'Secure lockers, hot showers, and fresh towel service.',
  },
];

export const MEMBERSHIP_PLANS = [
  {
    id: 'plan-monthly',
    slug: 'monthly',
    name: 'Monthly',
    durationMonths: 1,
    durationLabel: '1 Month',
    price: 999,
    currency: 'INR',
    isPopular: false,
    isActive: true,
    validityText: '1 calendar month membership validity',
    checkoutValidity: '1 calendar month validity • Instant activation',
    benefits: [
      'Full gym floor & free weights access',
      'Cardio & functional turf zone',
      'Locker room & shower access',
    ],
  },
  {
    id: 'plan-half-yearly',
    slug: 'half-yearly',
    name: 'Half-Yearly',
    durationMonths: 6,
    durationLabel: '6 Months',
    price: 4999,
    currency: 'INR',
    isPopular: true,
    isActive: true,
    validityText: '6 calendar months membership validity',
    checkoutValidity: '6 calendar months validity • Instant activation',
    benefits: [
      'Everything in Monthly plan',
      '2 Personal Trainer assessment sessions',
      'Progress check-ins every 60 days',
      'Priority peak-hour floor access',
    ],
  },
  {
    id: 'plan-yearly',
    slug: 'yearly',
    name: 'Yearly',
    durationMonths: 12,
    durationLabel: '1 Year',
    price: 8999,
    currency: 'INR',
    isPopular: false,
    isActive: true,
    validityText: '12 calendar months membership validity',
    checkoutValidity: '12 calendar months validity • Instant activation',
    benefits: [
      'Everything in Half-Yearly plan',
      '4 Guest passes per quarter',
      'Dedicated locker & towel service',
      'Priority booking for floor conditioning',
    ],
  },
];

export const TESTIMONIALS = [
  {
    id: 'priya',
    name: 'Priya Nair',
    tier: 'Half-Yearly Member',
    quote:
      '"Dropped 11 kg in five months with Ananya\'s conditioning blocks. The turf zone and racks are never overcrowded even at 7 PM."',
    avatar: '/images/trainer-ananya.jpg',
  },
  {
    id: 'siddharth',
    name: 'Siddharth Menon',
    tier: 'Yearly Member',
    quote:
      '"Calibrated plates, zero ego, and coaches who actually watch your bar path. Best strength facility in Jaipur."',
    avatar: '/images/trainer-vikram.jpg',
  },
  {
    id: 'kabir',
    name: 'Kabir Malhotra',
    tier: 'Yearly Member',
    quote:
      '"Super clean locker rooms and seamless online renewal through the member dashboard. Worth every rupee."',
    avatar: '/images/trainer-rohan.jpg',
  },
];

export const CLUB_CONTACT_INFO = {
  clubName: 'Jaipur Flagship Club',
  address: 'QVG9+QRF, Tuwariyan Ki Dhani, Vidhani, Shri Kishanpura, Rajasthan 302022',
  phone: '+91 80 4123 8890',
  hours: 'Mon – Sun • 5:30 AM – 10:30 PM',
  email: 'hello@fitzone.in',
  coordinates: '26.7769° N, 75.8696° E',
};

export const DEFAULT_MOCK_USER = {
  id: 'usr-0418',
  memberCode: 'FZ-2026-0418',
  name: 'Ayush Kumar',
  email: 'ayush.kumar@fitzone.in',
  phone: '+91 98450 11223',
  role: 'user',
  avatar: STITCH_IMAGES.memberAvatar,
};

export const DEFAULT_MOCK_MEMBERSHIP = {
  id: 'mem-103',
  planSlug: 'half-yearly',
  planName: 'Half-Yearly',
  durationLabel: '6 Months Access',
  startDate: '2026-09-01T00:00:00.000Z',
  endDate: '2027-02-28T23:59:59.000Z',
  status: 'active',
};

export const DEFAULT_MOCK_MEMBERSHIP_HISTORY = [
  DEFAULT_MOCK_MEMBERSHIP,
  {
    id: 'mem-102',
    planSlug: 'monthly',
    planName: 'Monthly',
    durationLabel: '1 Month Access',
    startDate: '2026-08-01T00:00:00.000Z',
    endDate: '2026-08-31T23:59:59.000Z',
    status: 'expired',
  },
  {
    id: 'mem-101',
    planSlug: 'monthly',
    planName: 'Monthly',
    durationLabel: '1 Month Access',
    startDate: '2026-07-01T00:00:00.000Z',
    endDate: '2026-07-31T23:59:59.000Z',
    status: 'expired',
  },
];

export const DEFAULT_MOCK_PAYMENTS = [
  {
    id: 'pay-3',
    razorpayPaymentId: 'pay_RZP948102',
    razorpayOrderId: 'order_RZP948102',
    planName: 'Half-Yearly (6 Months)',
    date: '2026-09-01T10:15:00.000Z',
    amount: 4999,
    status: 'paid',
  },
  {
    id: 'pay-2',
    razorpayPaymentId: 'pay_RZP712049',
    razorpayOrderId: 'order_RZP712049',
    planName: 'Monthly (1 Month)',
    date: '2026-08-01T09:30:00.000Z',
    amount: 999,
    status: 'paid',
  },
  {
    id: 'pay-1',
    razorpayPaymentId: 'pay_RZP601882',
    razorpayOrderId: 'order_RZP601882',
    planName: 'Monthly (1 Month)',
    date: '2026-07-01T08:45:00.000Z',
    amount: 999,
    status: 'paid',
  },
];

export const MOCK_ADMIN_MONTHLY_REVENUE = [
  { month: 'JUL', heightPercent: 55, amount: 185000 },
  { month: 'AUG', heightPercent: 64, amount: 214000 },
  { month: 'SEP', heightPercent: 72, amount: 242000 },
  { month: 'OCT', heightPercent: 68, amount: 229000 },
  { month: 'NOV', heightPercent: 85, amount: 288000 },
  { month: 'DEC', heightPercent: 96, amount: 324000, highlight: true },
];

export const MOCK_ADMIN_USERS = [
  {
    id: 'u-1',
    name: 'Ayush Kumar',
    email: 'ayush.kumar@fitzone.in',
    phone: '+91 98450 11223',
    planName: 'Half-Yearly',
    membershipStatus: 'active',
    isActive: true,
    joinedAt: '2026-07-01T08:45:00.000Z',
  },
  {
    id: 'u-2',
    name: 'Priya Nair',
    email: 'priya.nair@gmail.com',
    phone: '+91 99001 44556',
    planName: 'Yearly',
    membershipStatus: 'active',
    isActive: true,
    joinedAt: '2026-06-15T11:20:00.000Z',
  },
  {
    id: 'u-3',
    name: 'Rohit Verma',
    email: 'rohit.v@gmail.com',
    phone: '+91 98860 77889',
    planName: 'Monthly',
    membershipStatus: 'expired',
    isActive: true,
    joinedAt: '2026-10-01T07:10:00.000Z',
  },
  {
    id: 'u-4',
    name: 'Neha Sharma',
    email: 'neha.s@gmail.com',
    phone: '+91 97410 33221',
    planName: 'Half-Yearly',
    membershipStatus: 'active',
    isActive: true,
    joinedAt: '2026-12-03T09:42:00.000Z',
  },
  {
    id: 'u-5',
    name: 'Karthik Rao',
    email: 'karthik.rao@outlook.com',
    phone: '+91 96112 55443',
    planName: 'Monthly',
    membershipStatus: 'suspended',
    isActive: false,
    joinedAt: '2026-12-02T16:15:00.000Z',
  },
];

export const MOCK_ADMIN_MEMBERSHIPS = [
  {
    id: 'am-1',
    userName: 'Ayush Kumar',
    userEmail: 'ayush.kumar@fitzone.in',
    planName: 'Half-Yearly',
    startDate: '2026-09-01T00:00:00.000Z',
    endDate: '2027-02-28T23:59:59.000Z',
    status: 'active',
  },
  {
    id: 'am-2',
    userName: 'Priya Nair',
    userEmail: 'priya.nair@gmail.com',
    planName: 'Yearly',
    startDate: '2026-06-15T00:00:00.000Z',
    endDate: '2027-06-14T23:59:59.000Z',
    status: 'active',
  },
  {
    id: 'am-3',
    userName: 'Rohit Verma',
    userEmail: 'rohit.v@gmail.com',
    planName: 'Monthly',
    startDate: '2026-10-01T00:00:00.000Z',
    endDate: '2026-10-31T23:59:59.000Z',
    status: 'expired',
  },
  {
    id: 'am-4',
    userName: 'Neha Sharma',
    userEmail: 'neha.s@gmail.com',
    planName: 'Half-Yearly',
    startDate: '2026-12-03T00:00:00.000Z',
    endDate: '2027-06-02T23:59:59.000Z',
    status: 'active',
  },
  {
    id: 'am-5',
    userName: 'Karthik Rao',
    userEmail: 'karthik.rao@outlook.com',
    planName: 'Monthly',
    startDate: '2026-11-15T00:00:00.000Z',
    endDate: '2026-12-14T23:59:59.000Z',
    status: 'suspended',
  },
];

export const MOCK_ADMIN_PAYMENTS = [
  {
    id: 'ap-1',
    paymentId: 'pay_RZP948102',
    userName: 'Ayush Kumar',
    planName: 'Half-Yearly',
    amount: 4999,
    status: 'paid',
    date: '2026-09-01T10:15:00.000Z',
  },
  {
    id: 'ap-2',
    paymentId: 'pay_RZP948011',
    userName: 'Priya Nair',
    planName: 'Yearly',
    amount: 8999,
    status: 'paid',
    date: '2026-06-15T11:22:00.000Z',
  },
  {
    id: 'ap-3',
    paymentId: 'order_RZP949330',
    userName: 'Neha Sharma',
    planName: 'Half-Yearly',
    amount: 4999,
    status: 'pending',
    date: '2026-12-03T09:45:00.000Z',
  },
  {
    id: 'ap-4',
    paymentId: 'order_RZP944120',
    userName: 'Rohit Verma',
    planName: 'Monthly',
    amount: 999,
    status: 'failed',
    date: '2026-11-28T18:10:00.000Z',
  },
];

export const MOCK_ADMIN_CONTACTS = [
  {
    id: 'c-1',
    name: 'TechPark Jaipur HR',
    email: 'wellness@techparkblr.in',
    phone: '+91 80 4990 1200',
    subject: 'Corporate Annual Passes Inquiry',
    message: 'Corporate inquiry from TechPark Jaipur regarding 25 annual passes for our engineering team.',
    status: 'new',
    createdAt: '2026-12-03T08:30:00.000Z',
  },
  {
    id: 'c-2',
    name: 'Ananya Rao',
    email: 'ananya.rao@gmail.com',
    phone: '+91 98451 22019',
    subject: 'Morning Facility Tour',
    message: 'Would like to visit the Jaipur club tomorrow at 7:00 AM for a guided tour before signing up.',
    status: 'new',
    createdAt: '2026-12-02T19:15:00.000Z',
  },
  {
    id: 'c-3',
    name: 'Devansh Kapoor',
    email: 'devansh.k@yahoo.com',
    phone: '+91 99160 88442',
    subject: 'Personal Training Availability',
    message: 'Looking for evening strength coaching slots with Coach Vikram after 6:30 PM.',
    status: 'read',
    createdAt: '2026-12-01T14:20:00.000Z',
  },
  {
    id: 'c-4',
    name: 'Meera Iyer',
    email: 'meera.iyer@outlook.com',
    phone: '+91 98802 11904',
    subject: 'Payment Receipt Query',
    message: 'Received my Razorpay receipt and membership is active. Thank you for the quick help.',
    status: 'resolved',
    createdAt: '2026-11-29T10:05:00.000Z',
  },
];
