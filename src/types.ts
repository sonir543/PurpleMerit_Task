export type AuthStep =
  | 'closed'
  | 'entry'
  | 'password'
  | 'create-password'
  | 'forgot-password'
  | 'reset-sent'
  | 'otp'
  | 'profile'
  | 'crop-photo'
  | 'upload-error'
  | 'website-builder';

export type EntryMode = 'email' | 'mobile';

export type ThemeColor = 'purple' | 'charcoal' | 'orange' | 'red';
export type ThemeFont = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist';

export type SidebarTab =
  | 'home'
  | 'bookings'
  | 'messages'
  | 'analytics'
  | 'brands'
  | 'dm-automation'
  | 'scheduling'
  | 'wallet'
  | 'learn';

export type BookingsSubView = 'dashboard' | 'availability';

export type DayName =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface TimeSlot {
  id: string;
  start: string; // e.g. "10:00 AM"
  end: string;   // e.g. "1:00 PM"
}

export interface DayAvailability {
  day: DayName;
  enabled: boolean;
  slots: TimeSlot[];
}

export interface UnavailableRange {
  id: string;
  monthLabel: string; // e.g. "OCT"
  dateRangeLabel: string; // e.g. "15–18"
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  note: string;
}

export interface BookingRules {
  breakBetweenCalls: string;
  noticeBeforeBooking: string;
  bookUpTo: string;
}

export interface CallPricing {
  videoEnabled: boolean;
  videoPrice: number;
  videoDuration: number;
  voiceEnabled: boolean;
  voicePrice: number;
  voiceDuration: number;
  brandCallEnabled: boolean;
  brandMinBudget: number;
  aiAgentForBrands: boolean;
}

export interface CallRequest {
  id: string;
  name: string;
  initial: string;
  handle: string;
  type: 'fan' | 'brand';
  callMode: 'Video' | 'Voice';
  durationMin: number;
  price: number;
  respondInHours: number;
  dateLabel: string; // "Thu, Oct 8 · 4:00 – 4:30 PM"
  dateFullLabel: string; // "Thu, Oct 8 · 4:00 – 4:30 PM IST"
  badgeText: string; // "First-time booking" | "Booked 2 calls before"
  memberSince: string; // "Fan since Aug 2026"
  message: string;
  overlapNote?: string;
  slotKey: string;
  status: 'pending' | 'accepted' | 'declined';
}

export type CallTimingState = 'later' | 'soon' | 'live';

export interface UpcomingCall {
  id: string;
  name: string;
  initial: string;
  dayOfWeek: string; // "TODAY" | "WED" | "SAT" | "THU"
  dayNumber: string; // "5" | "7" | "10" | "22"
  dateIso: string;   // "2026-10-05" etc. for unavailable conflict check
  timeRange: string; // "4:00 – 4:30 PM"
  startTimeShort: string; // "4:00 PM"
  callMode: 'Video' | 'Voice';
  durationMin: number;
  price: number;
  startsInLabel: string; // "2h 15m" | "8 min" | "Started 2 min ago"
  opensAtLabel?: string; // "Opens at 3:50 PM"
  isPrimaryNext?: boolean;
  type: 'fan' | 'brand';
  status: 'upcoming' | 'cancelled' | 'completed';
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  mobile?: string;
  username: string;
  avatarUrl: string | null;
  themeColor: ThemeColor;
  themeFont: ThemeFont;
}
