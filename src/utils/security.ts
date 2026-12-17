import { TimeSlot } from '../types';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/jpg'] as const;
export const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'api',
  'auth',
  'login',
  'signup',
  'bookings',
  'dashboard',
  'settings',
  'support',
  'help',
  'root',
  'system',
  'creators',
  'null',
  'undefined',
]);

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateEmail(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeEmail(raw);
  if (!normalized) {
    return { valid: false, normalized, error: 'Please enter a valid email address.' };
  }
  if (normalized.length > 254) {
    return { valid: false, normalized, error: 'Please enter a valid email address.' };
  }
  // Reject whitespace, angle brackets, quotes, consecutive dots
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
  if (!emailRegex.test(normalized) || normalized.includes('..')) {
    return { valid: false, normalized, error: 'Please enter a valid email address.' };
  }
  return { valid: true, normalized };
}

export function extractMobileDigits(raw: string): string {
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+91') && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

export function formatIndianMobile(raw: string): string {
  const digits = extractMobileDigits(raw);
  if (!digits) return '';
  if (digits.length <= 5) {
    return `+91 ${digits}`;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function validateMobile(raw: string): { valid: boolean; formatted: string; digits: string; error?: string } {
  const digits = extractMobileDigits(raw);
  const formatted = formatIndianMobile(raw);
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      formatted,
      digits,
      error: 'Please enter a valid 10-digit mobile number.',
    };
  }
  return { valid: true, formatted, digits };
}

export function validatePassword(pw: string): { valid: boolean; error?: string } {
  if (pw.length < 8) {
    return {
      valid: false,
      error: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
    };
  }
  const hasLetter = /[a-zA-Z]/.test(pw);
  const hasNumber = /\d/.test(pw);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(pw);
  if (!hasLetter || !hasNumber || !hasSymbol) {
    return {
      valid: false,
      error: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
    };
  }
  return { valid: true };
}

export function sanitizeUsername(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 30);
}

export function validateUsername(
  raw: string,
  takenUsernames: Set<string> = new Set()
): { valid: boolean; cleaned: string; error?: string; suggestions?: string[] } {
  const cleaned = sanitizeUsername(raw);
  if (cleaned.length < 3) {
    return { valid: false, cleaned, error: 'Username must be at least 3 characters.' };
  }
  if (/^[._-]|[._-]$/.test(cleaned) || cleaned.includes('..')) {
    return { valid: false, cleaned, error: 'Username cannot start, end, or repeat dots/symbols.' };
  }
  if (RESERVED_USERNAMES.has(cleaned)) {
    return { valid: false, cleaned, error: 'This username is reserved.' };
  }
  if (takenUsernames.has(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'This username is already taken.',
      suggestions: [`${cleaned}.kapoor`, `${cleaned}_k`, `its${cleaned}`],
    };
  }
  return { valid: true, cleaned };
}

export function sanitizeText(input: string, maxLen = 300): string {
  // Strip HTML tags and dangerous control chars while keeping safe punctuation
  const stripped = input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return stripped.slice(0, maxLen);
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const validExt = lowerName.endsWith('.png') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg');
  const validMime = ALLOWED_IMAGE_MIME.includes(file.type as (typeof ALLOWED_IMAGE_MIME)[number]);

  if (!validMime && !validExt) {
    return { valid: false, error: 'Unsupported format. Please use a PNG or JPG under 5MB.' };
  }
  if (lowerName.endsWith('.svg') || file.type === 'image/svg+xml') {
    return { valid: false, error: 'SVG files are not permitted. Please use PNG or JPG.' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'This file is too large. Please use a PNG or JPG under 5MB.' };
  }
  if (file.size === 0) {
    return { valid: false, error: 'Selected image appears to be empty.' };
  }
  return { valid: true };
}

export function validateOtpDigits(digits: string[]): { valid: boolean; code: string } {
  const code = digits.join('');
  return { valid: /^\d{6}$/.test(code), code };
}

export function generateSessionToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

export function parseTimeToMinutes(timeStr: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();
  if (hours === 12) hours = 0;
  if (meridiem === 'PM') hours += 12;
  return hours * 60 + mins;
}

export function isEndAfterStart(start: string, end: string): boolean {
  const s = parseTimeToMinutes(start);
  const e = parseTimeToMinutes(end);
  return s >= 0 && e > s;
}

export function hasSlotOverlap(slots: TimeSlot[], candidate: { start: string; end: string; id?: string }): boolean {
  const cs = parseTimeToMinutes(candidate.start);
  const ce = parseTimeToMinutes(candidate.end);
  if (cs < 0 || ce <= cs) return true;
  return slots.some((slot) => {
    if (candidate.id && slot.id === candidate.id) return false;
    const ss = parseTimeToMinutes(slot.start);
    const se = parseTimeToMinutes(slot.end);
    return cs < se && ce > ss;
  });
}

export function clampPrice(value: number, min = 0, max = 500000): number {
  if (!Number.isFinite(value) || Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}
