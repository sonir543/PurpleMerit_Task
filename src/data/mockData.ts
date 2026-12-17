import {
  BookingRules,
  CallPricing,
  CallRequest,
  DayAvailability,
  DayName,
  UnavailableRange,
  UpcomingCall,
  UserProfile,
} from '../types';

export const REGISTERED_EMAILS: Record<
  string,
  {
    password: string;
    profile: UserProfile;
  }
> = {
  'aanya@example.com': {
    password: 'Password@1',
    profile: {
      firstName: 'Aanya',
      lastName: 'Kapoor',
      email: 'aanya@example.com',
      username: 'aanya',
      avatarUrl: null,
      themeColor: 'purple',
      themeFont: 'Geist',
    },
  },
  'karinadang.design@gmail.com': {
    password: 'Password@1',
    profile: {
      firstName: 'Karina',
      lastName: 'Dang',
      email: 'karinadang.design@gmail.com',
      username: 'aanya',
      avatarUrl: null,
      themeColor: 'purple',
      themeFont: 'Geist',
    },
  },
};

export const INITIAL_TAKEN_USERNAMES = new Set<string>([
  'maya',
  'priya',
  'kabir',
  'zomato',
  'creator',
]);

export const DEMO_OTP_CODE = '123456';

export const DAY_ORDER: DayName[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const INITIAL_WEEKLY_HOURS: DayAvailability[] = [
  {
    day: 'Monday',
    enabled: true,
    slots: [
      { id: 'mon-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'mon-2', start: '3:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Tuesday',
    enabled: true,
    slots: [
      { id: 'tue-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'tue-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Wednesday',
    enabled: true,
    slots: [{ id: 'wed-1', start: '10:00 AM', end: '6:00 PM' }],
  },
  {
    day: 'Thursday',
    enabled: true,
    slots: [
      { id: 'thu-1', start: '11:00 AM', end: '1:00 PM' },
      { id: 'thu-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Friday',
    enabled: true,
    slots: [{ id: 'fri-1', start: '10:00 AM', end: '4:00 PM' }],
  },
  {
    day: 'Saturday',
    enabled: true,
    slots: [{ id: 'sat-1', start: '11:00 AM', end: '2:00 PM' }],
  },
  {
    day: 'Sunday',
    enabled: false,
    slots: [],
  },
];

export const INITIAL_UNAVAILABLE_DAYS: UnavailableRange[] = [
  {
    id: 'unavail-1',
    monthLabel: 'OCT',
    dateRangeLabel: '15–18',
    startDate: '2026-10-15',
    endDate: '2026-10-18',
    note: 'Travelling',
  },
];

export const DEFAULT_BOOKING_RULES: BookingRules = {
  breakBetweenCalls: '15 min',
  noticeBeforeBooking: '24 hours',
  bookUpTo: '30 days ahead',
};

export const INITIAL_PRICING: CallPricing = {
  videoEnabled: true,
  videoPrice: 1500,
  videoDuration: 30,
  voiceEnabled: true,
  voicePrice: 800,
  voiceDuration: 15,
  brandCallEnabled: true,
  brandMinBudget: 5000,
  aiAgentForBrands: true,
};

export const TIME_SLOT_OPTIONS: string[] = [
  '8:00 AM',
  '8:30 AM',
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
];

export const INITIAL_REQUESTS: CallRequest[] = [
  {
    id: 'req-priya',
    name: 'Priya Sharma',
    initial: 'P',
    handle: '@priya.wellness',
    type: 'fan',
    callMode: 'Video',
    durationMin: 30,
    price: 1500,
    respondInHours: 22,
    dateLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    dateFullLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    badgeText: 'First-time booking',
    memberSince: 'Fan since Aug 2026',
    message:
      'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    overlapNote: '1 other request for this time · the first one you accept gets the slot',
    slotKey: '2026-10-08T16:00',
    status: 'pending',
  },
  {
    id: 'req-rohan',
    name: 'Rohan Mehta',
    initial: 'R',
    handle: '@rohan.lifts',
    type: 'fan',
    callMode: 'Voice',
    durationMin: 15,
    price: 800,
    respondInHours: 40,
    dateLabel: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    dateFullLabel: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
    badgeText: 'Booked 2 calls before',
    memberSince: 'Fan since May 2026',
    message: 'Quick fitness Q&A, following up on your last reel.',
    slotKey: '2026-10-09T11:00',
    status: 'pending',
  },
];

export const INITIAL_UPCOMING_CALLS: UpcomingCall[] = [
  {
    id: 'call-kabir',
    name: 'Kabir Singh',
    initial: 'K',
    dayOfWeek: 'TODAY',
    dayNumber: '5',
    dateIso: '2026-10-05',
    timeRange: '4:00 – 4:30 PM',
    startTimeShort: '4:00 PM',
    callMode: 'Video',
    durationMin: 30,
    price: 1500,
    startsInLabel: '8 min',
    opensAtLabel: 'Opens at 3:50 PM',
    isPrimaryNext: true,
    type: 'fan',
    status: 'upcoming',
  },
  {
    id: 'call-ananya',
    name: 'Ananya Rao',
    initial: 'A',
    dayOfWeek: 'WED',
    dayNumber: '7',
    dateIso: '2026-10-21',
    timeRange: '6:00 – 6:15 PM',
    startTimeShort: '6:00 PM',
    callMode: 'Voice',
    durationMin: 15,
    price: 800,
    startsInLabel: 'Wed, Oct 21',
    type: 'fan',
    status: 'upcoming',
  },
  {
    id: 'call-meera',
    name: 'Meera Iyer',
    initial: 'M',
    dayOfWeek: 'SAT',
    dayNumber: '10',
    dateIso: '2026-10-10',
    timeRange: '12:00 – 12:30 PM',
    startTimeShort: '12:00 PM',
    callMode: 'Video',
    durationMin: 30,
    price: 1500,
    startsInLabel: 'Sat, Oct 10',
    type: 'fan',
    status: 'upcoming',
  },
  {
    id: 'call-mamaearth',
    name: 'Mamaearth',
    initial: 'M',
    dayOfWeek: 'THU',
    dayNumber: '22',
    dateIso: '2026-10-22',
    timeRange: '2:00 – 2:30 PM',
    startTimeShort: '2:00 PM',
    callMode: 'Video',
    durationMin: 30,
    price: 5000,
    startsInLabel: 'Thu, Oct 22',
    type: 'brand',
    status: 'upcoming',
  },
];

export const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
] as const;

export const TIMEZONE_OPTIONS = [
  'Asia/Kolkata (IST)',
  'America/New_York (EST)',
  'Europe/London (GMT)',
  'Asia/Singapore (SGT)',
  'America/Los_Angeles (PST)',
];
