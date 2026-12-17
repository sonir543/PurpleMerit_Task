import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
} from 'lucide-react';
import { AuthStep, EntryMode } from '../types';
import { DEMO_OTP_CODE, REGISTERED_EMAILS } from '../data/mockData';
import {
  formatIndianMobile,
  validateEmail,
  validateMobile,
  validateOtpDigits,
  validatePassword,
} from '../utils/security';

interface AuthFlowModalProps {
  step: Extract<
    AuthStep,
    'entry' | 'password' | 'create-password' | 'forgot-password' | 'reset-sent' | 'otp'
  >;
  entryMode: EntryMode;
  email: string;
  mobile: string;
  onChangeEntryMode: (mode: EntryMode) => void;
  onChangeEmail: (email: string) => void;
  onChangeMobile: (mobile: string) => void;
  onStepChange: (step: AuthStep) => void;
  onLoginSuccess: (email: string, isNewUser: boolean, viaMobile?: string) => void;
  onClose: () => void;
}

export const AuthFlowModal: React.FC<AuthFlowModalProps> = ({
  step,
  entryMode,
  email,
  mobile,
  onChangeEntryMode,
  onChangeEmail,
  onChangeMobile,
  onStepChange,
  onLoginSuccess,
  onClose,
}) => {
  const [emailError, setEmailError] = useState<string | null>(null);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpResendTimer, setOtpResendTimer] = useState(30);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Countdown for OTP resend
  useEffect(() => {
    if (step !== 'otp' || otpResendTimer <= 0) return;
    const timer = window.setInterval(() => {
      setOtpResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, otpResendTimer]);

  // Countdown for brute-force lockout
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  // Reset transient inputs when returning to entry
  const goToEntry = () => {
    setPassword('');
    setPasswordError(null);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
    setResendNotice(null);
    onStepChange('entry');
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateEmail(email);
    if (!res.valid) {
      setEmailError(res.error ?? 'Please enter a valid email address.');
      return;
    }
    setEmailError(null);
    onChangeEmail(res.normalized);
    setPassword('');
    setPasswordError(null);

    if (REGISTERED_EMAILS[res.normalized]) {
      onStepChange('password');
    } else {
      onStepChange('create-password');
    }
  };

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateMobile(mobile);
    if (!res.valid) {
      setMobileError(res.error ?? 'Please enter a valid mobile number.');
      return;
    }
    setMobileError(null);
    onChangeMobile(res.formatted);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
    setOtpResendTimer(30);
    onStepChange('otp');
    setTimeout(() => otpRefs.current[0]?.focus(), 50);
  };

  const handleLoginPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    const record = REGISTERED_EMAILS[email];
    if (!record || password !== record.password) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockoutSeconds(30);
        setPasswordError('Too many failed attempts. Try again in 30s or reset your password.');
      } else {
        setPasswordError('Incorrect password. Try again or reset it.');
      }
      return;
    }
    setFailedAttempts(0);
    setPasswordError(null);
    onLoginSuccess(email, false);
  };

  const handleCreatePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePassword(password);
    if (!check.valid) {
      setPasswordError(
        check.error ??
          'Password must be 8+ characters and include a letter, a number, and a symbol.'
      );
      return;
    }
    setPasswordError(null);
    onLoginSuccess(email, true);
  };

  const handleOtpChange = (index: number, rawVal: string) => {
    const clean = rawVal.replace(/\D/g, '');
    if (clean.length > 1) {
      // Handle paste
      const chars = clean.slice(0, 6).split('');
      const next = [...otpDigits];
      chars.forEach((c, i) => {
        if (index + i < 6) next[index + i] = c;
      });
      setOtpDigits(next);
      setOtpError(null);
      const nextFocus = Math.min(index + chars.length, 5);
      otpRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    setOtpError(null);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, code } = validateOtpDigits(otpDigits);
    if (!valid) return;
    if (code !== DEMO_OTP_CODE) {
      setOtpError("That code didn't match. Try again.");
      return;
    }
    setOtpError(null);
    onLoginSuccess('', true, mobile);
  };

  const createPwValidation = validatePassword(password);
  const isOtpComplete = otpDigits.every((d) => /^\d$/.test(d));
  const formattedTimer = `00:${String(otpResendTimer).padStart(2, '0')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Creators.app Authentication"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-white/35 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[20px] border border-[#EAEAEA] shadow-[0_20px_55px_-15px_rgba(0,0,0,0.12)] px-8 py-9">
        {/* STEP 1: ENTRY (EMAIL OR MOBILE) */}
        {step === 'entry' && (
          <div>
            <div className="w-[54px] h-[54px] rounded-full checkerboard-avatar mx-auto mb-5 border border-[#EDEDED]" />

            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#141414] text-center">
              Welcome to Creators.app
            </h2>
            <p className="text-[13.5px] text-[#737373] text-center mt-1 mb-6">
              Please sign in or sign up below.
            </p>

            {entryMode === 'email' ? (
              <form onSubmit={handleEmailSubmit} noValidate>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="auth-email" className="text-[13px] font-medium text-[#141414]">
                    Email
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailError(null);
                      onChangeEntryMode('mobile');
                    }}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#525252] hover:text-[#141414] cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Use Mobile Number
                  </button>
                </div>

                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    onChangeEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="you@email.com"
                  className={`w-full h-[46px] px-3.5 rounded-[10px] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none transition-colors ${
                    emailError
                      ? 'border-[1.5px] border-[#141414]'
                      : 'border border-[#E2E2E2] focus:border-[#141414]'
                  }`}
                />

                {emailError && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#404040]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                    <span>{emailError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!email.trim()}
                  className={`w-full h-[44px] mt-4 rounded-[10px] text-[13.5px] font-medium transition-colors ${
                    email.trim()
                      ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                      : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
                  }`}
                >
                  Continue with Email
                </button>

                <div className="my-6 border-t border-[#EFEFEF]" />

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onLoginSuccess('aanya@example.com', false)}
                    className="w-full h-[42px] rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F3F3F3] text-[13.5px] font-medium text-[#141414] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-[15px] leading-none">G</span>
                    Sign in with Google
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoginSuccess('new.creator@example.com', true)}
                    className="w-full h-[42px] rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F3F3F3] text-[13.5px] font-medium text-[#141414] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                    </svg>
                    Sign in with Apple
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleMobileSubmit} noValidate>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="auth-mobile" className="text-[13px] font-medium text-[#141414]">
                    Mobile number
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileError(null);
                      onChangeEntryMode('email');
                    }}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#525252] hover:text-[#141414] cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Use Email
                  </button>
                </div>

                <input
                  id="auth-mobile"
                  type="tel"
                  autoComplete="tel"
                  value={mobile}
                  onChange={(e) => {
                    onChangeMobile(formatIndianMobile(e.target.value));
                    if (mobileError) setMobileError(null);
                  }}
                  placeholder="+91 00000 00000"
                  className={`w-full h-[46px] px-3.5 rounded-[10px] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none transition-colors ${
                    mobileError
                      ? 'border-[1.5px] border-[#141414]'
                      : 'border border-[#E2E2E2] focus:border-[#141414]'
                  }`}
                />

                {mobileError && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#404040]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                    <span>{mobileError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={mobile.replace(/\D/g, '').length < 10}
                  className={`w-full h-[44px] mt-4 rounded-[10px] text-[13.5px] font-medium transition-colors ${
                    mobile.replace(/\D/g, '').length >= 10
                      ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                      : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
                  }`}
                >
                  Send Code
                </button>
              </form>
            )}
          </div>
        )}

        {/* STEP 2A: RETURNING USER PASSWORD */}
        {step === 'password' && (
          <form onSubmit={handleLoginPasswordSubmit} noValidate>
            <button
              type="button"
              aria-label="Go back"
              onClick={goToEntry}
              className="text-[#525252] hover:text-[#141414] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="bg-[#EBEBEB] rounded-[10px] px-4 py-3 flex items-center justify-between mb-6">
              <span className="text-[13.5px] text-[#262626] truncate">{email}</span>
              <button
                type="button"
                onClick={goToEntry}
                className="text-[13px] font-semibold text-[#141414] hover:underline ml-3 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#141414]">
              Enter your password
            </h2>
            <p className="text-[13.5px] text-[#737373] mt-1 mb-5">
              Welcome back! Enter your password to continue.
            </p>

            <div className="relative">
              <input
                aria-label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Enter your password"
                className={`w-full h-[46px] pl-3.5 pr-10 rounded-[10px] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none transition-colors ${
                  passwordError
                    ? 'border-[1.5px] border-[#141414]'
                    : 'border border-[#E2E2E2] focus:border-[#141414]'
                }`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#141414] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {passwordError && (
              <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#404040]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                <span>{passwordError}</span>
              </p>
            )}

            <div className="flex justify-end mt-2.5">
              <button
                type="button"
                onClick={() => onStepChange('forgot-password')}
                className="text-[13px] font-semibold text-[#141414] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={!password || lockoutSeconds > 0}
              className={`w-full h-[44px] mt-5 rounded-[10px] text-[13.5px] font-medium transition-colors ${
                password && lockoutSeconds === 0
                  ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                  : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
              }`}
            >
              {lockoutSeconds > 0 ? `Locked (${lockoutSeconds}s)` : 'Log In'}
            </button>
          </form>
        )}

        {/* STEP 2B: NEW USER CREATE PASSWORD */}
        {step === 'create-password' && (
          <form onSubmit={handleCreatePasswordSubmit} noValidate>
            <button
              type="button"
              aria-label="Go back"
              onClick={goToEntry}
              className="text-[#525252] hover:text-[#141414] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="bg-[#EBEBEB] rounded-[10px] px-4 py-3 flex items-center justify-between mb-6">
              <span className="text-[13.5px] text-[#262626] truncate">{email}</span>
              <button
                type="button"
                onClick={goToEntry}
                className="text-[13px] font-semibold text-[#141414] hover:underline ml-3 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#141414]">
              Create a password
            </h2>
            <p className="text-[13.5px] text-[#737373] mt-1 mb-5">
              You&apos;re creating a new Creators.app account.
            </p>

            <div className="relative">
              <input
                aria-label="Create a password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  if (val.length > 0 && !validatePassword(val).valid) {
                    setPasswordError(
                      'Password must be 8+ characters and include a letter, a number, and a symbol.'
                    );
                  } else {
                    setPasswordError(null);
                  }
                }}
                placeholder="Create a password"
                className={`w-full h-[46px] pl-3.5 pr-10 rounded-[10px] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none transition-colors ${
                  passwordError
                    ? 'border-[1.5px] border-[#141414]'
                    : 'border border-[#E2E2E2] focus:border-[#141414]'
                }`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#141414] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {passwordError ? (
              <p role="alert" className="mt-2 flex items-start gap-1.5 text-[11.5px] text-[#404040]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#404040]" />
                <span>{passwordError}</span>
              </p>
            ) : (
              <p className="mt-2 text-[11.5px] text-[#737373]">
                Use 8+ characters with a mix of letters, numbers &amp; symbols.
              </p>
            )}

            <button
              type="submit"
              disabled={!createPwValidation.valid}
              className={`w-full h-[44px] mt-5 rounded-[10px] text-[13.5px] font-medium transition-colors ${
                createPwValidation.valid
                  ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                  : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
              }`}
            >
              Create Account
            </button>
          </form>
        )}

        {/* STEP 3A: FORGOT PASSWORD */}
        {step === 'forgot-password' && (
          <div>
            <button
              type="button"
              aria-label="Go back"
              onClick={() => onStepChange('password')}
              className="text-[#525252] hover:text-[#141414] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="bg-[#EBEBEB] rounded-[10px] px-4 py-3 flex items-center justify-between mb-6">
              <span className="text-[13.5px] text-[#262626] truncate">{email}</span>
              <button
                type="button"
                onClick={goToEntry}
                className="text-[13px] font-semibold text-[#141414] hover:underline ml-3 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#141414]">
              Reset your password
            </h2>
            <p className="text-[13.5px] text-[#737373] mt-1 mb-6">
              We&apos;ll send a reset link to the email above.
            </p>

            <button
              type="button"
              onClick={() => {
                setResendNotice(null);
                onStepChange('reset-sent');
              }}
              className="w-full h-[44px] rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              Send Reset Link
            </button>
          </div>
        )}

        {/* STEP 3B: CHECK YOUR INBOX */}
        {step === 'reset-sent' && (
          <div>
            <button
              type="button"
              aria-label="Go back"
              onClick={() => onStepChange('forgot-password')}
              className="text-[#525252] hover:text-[#141414] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="bg-[#EBEBEB] rounded-[10px] px-4 py-3 flex items-center justify-between mb-6">
              <span className="text-[13.5px] text-[#262626] truncate">{email}</span>
              <button
                type="button"
                onClick={goToEntry}
                className="text-[13px] font-semibold text-[#141414] hover:underline ml-3 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#141414]">
              Check your inbox
            </h2>
            <p className="text-[13.5px] text-[#737373] mt-1 mb-6">
              We&apos;ve sent a password reset link to {email}.
            </p>

            <button
              type="button"
              onClick={() => {
                setPasswordError(null);
                onStepChange('password');
              }}
              className="w-full h-[44px] rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              Back to Log In
            </button>

            <div className="mt-4 text-left">
              <button
                type="button"
                onClick={() => setResendNotice(`Reset link resent to ${email}`)}
                className="text-[12px] text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                Didn&apos;t get it? <span className="font-medium underline">Resend link</span>
              </button>
              {resendNotice && (
                <p className="text-[11.5px] text-[#15803D] mt-1">{resendNotice}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: MOBILE OTP VERIFICATION */}
        {step === 'otp' && (
          <form onSubmit={handleOtpSubmit} noValidate>
            <button
              type="button"
              aria-label="Go back"
              onClick={goToEntry}
              className="text-[#525252] hover:text-[#141414] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#141414]">
              Enter verification code
            </h2>
            <p className="text-[13.5px] text-[#737373] mt-1 mb-5">
              We sent a 6-digit code to {mobile}.
            </p>

            <div className="flex items-center justify-between gap-2">
              {otpDigits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    otpRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`Verification digit ${i + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  className={`w-[48px] h-[50px] text-center text-[16px] font-medium rounded-[10px] outline-none transition-colors ${
                    otpError
                      ? 'border-[1.5px] border-[#141414] text-[#141414]'
                      : 'border border-[#E2E2E2] focus:border-[#141414] text-[#141414]'
                  }`}
                />
              ))}
            </div>

            {otpError && (
              <p role="alert" className="mt-2.5 flex items-center gap-1.5 text-[12px] text-[#404040]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                <span>{otpError}</span>
              </p>
            )}

            <div className="mt-4 text-center text-[12px] text-[#737373]">
              Didn&apos;t get a code?{' '}
              {otpResendTimer > 0 ? (
                <span className="font-medium text-[#262626]">Resend in {formattedTimer}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOtpResendTimer(30);
                    setOtpError(null);
                  }}
                  className="font-semibold text-[#141414] hover:underline cursor-pointer"
                >
                  Resend code
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!isOtpComplete}
              className={`w-full h-[44px] mt-5 rounded-[10px] text-[13.5px] font-medium transition-colors ${
                isOtpComplete
                  ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                  : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
              }`}
            >
              Verify
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
