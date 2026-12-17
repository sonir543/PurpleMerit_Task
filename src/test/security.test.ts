import { describe, expect, it } from 'vitest';
import {
  clampPrice,
  formatIndianMobile,
  generateSessionToken,
  hasSlotOverlap,
  isEndAfterStart,
  MAX_IMAGE_BYTES,
  sanitizeText,
  sanitizeUsername,
  validateEmail,
  validateImageFile,
  validateMobile,
  validateOtpDigits,
  validatePassword,
  validateUsername,
} from '../utils/security';

describe('Security & Input Validation', () => {
  it('validates and normalizes emails while blocking XSS and malformed addresses', () => {
    expect(validateEmail('  Aanya@Example.COM  ')).toEqual({
      valid: true,
      normalized: 'aanya@example.com',
    });
    expect(validateEmail('aanya.kapoor').valid).toBe(false);
    expect(validateEmail('<script>alert(1)</script>@evil.com').valid).toBe(false);
    expect(validateEmail('user..name@example.com').valid).toBe(false);
    expect(validateEmail(`${'a'.repeat(250)}@example.com`).valid).toBe(false);
  });

  it('enforces strong password rules (8+ chars, letter, number, symbol)', () => {
    expect(validatePassword('weak123').valid).toBe(false);
    expect(validatePassword('OnlyLetters!').valid).toBe(false);
    expect(validatePassword('12345678!').valid).toBe(false);
    expect(validatePassword('NoSymbol123').valid).toBe(false);
    expect(validatePassword('Strong@123').valid).toBe(true);
  });

  it('sanitizes usernames against path traversal and blocks reserved/taken handles', () => {
    expect(sanitizeUsername('../Admin/<script>')).toBe('..adminscript');
    expect(validateUsername('admin').valid).toBe(false);
    expect(validateUsername('..bad').valid).toBe(false);

    const taken = new Set(['aanya']);
    const takenCheck = validateUsername('aanya', taken);
    expect(takenCheck.valid).toBe(false);
    expect(takenCheck.error).toBe('This username is already taken.');
    expect(takenCheck.suggestions).toEqual(['aanya.kapoor', 'aanya_k', 'itsaanya']);

    expect(validateUsername('aanya_k', taken).valid).toBe(true);
  });

  it('strips dangerous HTML/control characters from free-text inputs and enforces max length', () => {
    const dirty = '<script>alert("xss")</script>Sorry, travelling\u0007 today!';
    const cleaned = sanitizeText(dirty, 300);
    expect(cleaned).not.toContain('<');
    expect(cleaned).not.toContain('>');
    expect(cleaned).not.toContain('\u0007');
    expect(sanitizeText('a'.repeat(400), 300).length).toBe(300);
  });

  it('rejects oversized, empty, or SVG/HTML files on avatar upload', () => {
    const validPng = new File([new Uint8Array(1024)], 'avatar.png', { type: 'image/png' });
    expect(validateImageFile(validPng).valid).toBe(true);

    const hugeFile = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], 'huge.jpg', {
      type: 'image/jpeg',
    });
    expect(validateImageFile(hugeFile)).toEqual({
      valid: false,
      error: 'This file is too large. Please use a PNG or JPG under 5MB.',
    });

    const svgPayload = new File(['<svg onload="alert(1)"/>'], 'xss.svg', {
      type: 'image/svg+xml',
    });
    expect(validateImageFile(svgPayload).valid).toBe(false);

    const emptyFile = new File([], 'empty.png', { type: 'image/png' });
    expect(validateImageFile(emptyFile).valid).toBe(false);
  });

  it('validates Indian mobile numbers and 6-digit OTPs', () => {
    expect(formatIndianMobile('9876543210')).toBe('+91 98765 43210');
    expect(validateMobile('+91 98765 43210').valid).toBe(true);
    expect(validateMobile('12345').valid).toBe(false);

    expect(validateOtpDigits(['1', '2', '3', '4', '5', '6']).valid).toBe(true);
    expect(validateOtpDigits(['1', '2', 'a', '4', '5', '6']).valid).toBe(false);
  });

  it('prevents overlapping or inverted weekly time slots and negative pricing', () => {
    expect(isEndAfterStart('7:00 PM', '9:00 PM')).toBe(true);
    expect(isEndAfterStart('9:00 PM', '7:00 PM')).toBe(false);

    const existing = [
      { id: '1', start: '10:00 AM', end: '1:00 PM' },
      { id: '2', start: '3:00 PM', end: '6:00 PM' },
    ];
    expect(hasSlotOverlap(existing, { start: '5:00 PM', end: '7:00 PM' })).toBe(true);
    expect(hasSlotOverlap(existing, { start: '7:00 PM', end: '9:00 PM' })).toBe(false);

    expect(clampPrice(-500)).toBe(0);
    expect(clampPrice(Number.NaN)).toBe(0);
    expect(clampPrice(1500.6)).toBe(1501);
  });

  it('generates unique high-entropy session tokens', () => {
    const t1 = generateSessionToken();
    const t2 = generateSessionToken();
    expect(t1).toHaveLength(32);
    expect(t1).not.toBe(t2);
  });
});
