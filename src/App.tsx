import React, { useState } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';
import {
  AuthStep,
  BookingRules,
  BookingsSubView,
  CallPricing,
  CallRequest,
  CallTimingState,
  DayAvailability,
  EntryMode,
  SidebarTab,
  ThemeColor,
  ThemeFont,
  UnavailableRange,
  UpcomingCall,
  UserProfile,
} from './types';
import {
  DEFAULT_BOOKING_RULES,
  INITIAL_PRICING,
  INITIAL_REQUESTS,
  INITIAL_UNAVAILABLE_DAYS,
  INITIAL_UPCOMING_CALLS,
  INITIAL_WEEKLY_HOURS,
  REGISTERED_EMAILS,
} from './data/mockData';
import { generateSessionToken } from './utils/security';
import { LandingPage } from './components/LandingPage';
import { AuthFlowModal } from './components/AuthFlowModal';
import { ProfileOnboardingModal } from './components/ProfileOnboardingModal';
import { WebsiteBuilderStep } from './components/WebsiteBuilderStep';
import { Sidebar } from './components/Sidebar';
import { BookingsHome } from './components/BookingsHome';
import { AvailabilityPricingPage } from './components/AvailabilityPricingPage';
import { RequestDetailsDrawer } from './components/RequestDetailsDrawer';
import { DeclineRequestModal } from './components/DeclineRequestModal';
import { GlobalCallToast } from './components/GlobalCallToast';
import { HomePage } from './components/HomePage';
import { CallLobbyModal, PublicBookingModal } from './components/BookingAndLobbyModals';

export interface AppProps {
  initialView?: 'landing' | 'dashboard';
  initialAuthStep?: AuthStep;
  initialFirstTimeSetup?: boolean;
}

export const App: React.FC<AppProps> = ({
  initialView = 'landing',
  initialAuthStep = 'closed',
  initialFirstTimeSetup = false,
}) => {
  // App Flow State
  const [view, setView] = useState<'landing' | 'website-builder' | 'dashboard'>(
    initialView === 'dashboard' ? 'dashboard' : 'landing'
  );
  const [authStep, setAuthStep] = useState<AuthStep>(initialAuthStep);
  const [entryMode, setEntryMode] = useState<EntryMode>('email');
  const [authEmail, setAuthEmail] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [sessionToken, setSessionToken] = useState<string | null>(
    initialView === 'dashboard' ? 'demo-session' : null
  );

  // User Profile
  const [profile, setProfile] = useState<UserProfile>({
    firstName: 'Aanya',
    lastName: 'Kapoor',
    email: 'aanya@example.com',
    username: 'aanya',
    avatarUrl: null,
    themeColor: 'purple',
    themeFont: 'Geist',
  });

  // Dashboard Navigation
  const [activeTab, setActiveTab] = useState<SidebarTab>('bookings');
  const [bookingsSubView, setBookingsSubView] = useState<BookingsSubView>('dashboard');
  const [isFirstTimeSetup, setIsFirstTimeSetup] = useState<boolean>(initialFirstTimeSetup);
  const [aiBrandAgentEnabled, setAiBrandAgentEnabled] = useState<boolean>(false);

  // Availability & Pricing State
  const [weeklyHours, setWeeklyHours] = useState<DayAvailability[]>(INITIAL_WEEKLY_HOURS);
  const [unavailableDays, setUnavailableDays] = useState<UnavailableRange[]>(
    INITIAL_UNAVAILABLE_DAYS
  );
  const [bookingRules, setBookingRules] = useState<BookingRules>(DEFAULT_BOOKING_RULES);
  const [pricing, setPricing] = useState<CallPricing>(INITIAL_PRICING);
  const [timezone, setTimezone] = useState<string>('Asia/Kolkata (IST)');

  // Bookings & Requests State
  const [requests, setRequests] = useState<CallRequest[]>(INITIAL_REQUESTS);
  const [upcomingCalls, setUpcomingCalls] = useState<UpcomingCall[]>(INITIAL_UPCOMING_CALLS);
  const [pastCalls, setPastCalls] = useState<UpcomingCall[]>([]);
  const [earnedOct, setEarnedOct] = useState<number>(24300);

  // Call timing & global toast state (Pages 44, 45, 46, 78, 79)
  const [callTimingState, setCallTimingState] = useState<CallTimingState>('soon');
  const [globalToastVisible, setGlobalToastVisible] = useState<boolean>(true);

  // Modals & Drawers
  const [detailRequest, setDetailRequest] = useState<CallRequest | null>(null);
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null);
  const [lobbyCall, setLobbyCall] = useState<UpcomingCall | null>(null);
  const [publicBookingOpen, setPublicBookingOpen] = useState<boolean>(false);
  const [showBrandCallModal, setShowBrandCallModal] = useState<boolean>(false);
  const [brandNameInput, setBrandNameInput] = useState('');
  const [brandBudgetInput, setBrandBudgetInput] = useState('10000');

  // Bottom Status Toast (Decline Undo / Copy link / Accept)
  const [statusBanner, setStatusBanner] = useState<{
    message: string;
    undoRequestId?: string;
  } | null>(null);

  // Flow Controls Popover
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const showToast = (message: string, undoRequestId?: string) => {
    setStatusBanner({ message, undoRequestId });
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev?.message === message ? null : prev));
    }, 5500);
  };

  // Auth Completion
  const handleLoginSuccess = (emailUsed: string, isNewUser: boolean, viaMobile?: string) => {
    setSessionToken(generateSessionToken());
    if (!isNewUser && emailUsed && REGISTERED_EMAILS[emailUsed]) {
      setProfile(REGISTERED_EMAILS[emailUsed].profile);
      setAuthStep('closed');
      setIsFirstTimeSetup(false);
      setView('dashboard');
      setActiveTab('bookings');
      setBookingsSubView('dashboard');
      return;
    }

    // New user -> Complete your profile (empty form as on Page 7)
    setProfile({
      firstName: '',
      lastName: '',
      email: emailUsed || 'new.creator@example.com',
      mobile: viaMobile,
      username: '',
      avatarUrl: null,
      themeColor: 'purple',
      themeFont: 'Geist',
    });
    setAuthStep('profile');
  };

  const handleProfileComplete = () => {
    setAuthStep('closed');
    setView('website-builder');
  };

  const handleWebsiteFinish = () => {
    setIsFirstTimeSetup(true);
    setView('dashboard');
    setActiveTab('bookings');
    setBookingsSubView('dashboard');
  };

  // Accept / Decline Call Requests
  const handleAcceptRequest = (req: CallRequest) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === req.id) return { ...r, status: 'accepted' };
        // If another pending request shares the same slotKey, keep or auto-handle cleanly
        return r;
      })
    );
    const parts = req.dateLabel.split('·');
    const dayBadge = parts[0]?.trim().split(' ') ?? ['THU', '8'];
    const timeRange = parts[1]?.trim() || '4:00 – 4:30 PM';
    const newUpcoming: UpcomingCall = {
      id: `upcoming-${req.id}-${Date.now()}`,
      name: req.name,
      initial: req.initial,
      dayOfWeek: (dayBadge[0] || 'THU').replace(',', '').toUpperCase(),
      dayNumber: dayBadge[2] || '8',
      dateIso: req.slotKey.slice(0, 10),
      timeRange,
      startTimeShort: timeRange.split('–')[0]?.trim() || '4:00 PM',
      callMode: req.callMode,
      durationMin: req.durationMin,
      price: req.price,
      startsInLabel: parts[0]?.trim() || 'Thu, Oct 8',
      type: req.type,
      status: 'upcoming',
    };
    setUpcomingCalls((prev) => [...prev, newUpcoming]);
    setEarnedOct((e) => e + req.price);
    setDetailRequest(null);
    showToast(`Accepted ${req.name} · Added to Upcoming`);
  };

  const handleConfirmDecline = (req: CallRequest) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'declined' } : r))
    );
    setDeclineTarget(null);
    setDetailRequest(null);
    const firstName = req.name.split(' ')[0];
    showToast(
      `Request declined · ${firstName} is refunded ₹${req.price.toLocaleString('en-IN')}`,
      req.id
    );
  };

  const handleUndoDecline = (reqId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'pending' } : r))
    );
    setStatusBanner(null);
  };

  const handleCancelSingleCall = (call: UpcomingCall) => {
    setUpcomingCalls((prev) => prev.filter((c) => c.id !== call.id));
    setPastCalls((prev) => [{ ...call, status: 'cancelled' }, ...prev]);
    setEarnedOct((e) => Math.max(0, e - call.price));
    showToast(`Cancelled ${call.name} · ₹${call.price.toLocaleString('en-IN')} refunded`);
  };

  const handleCancelAllCalls = () => {
    const active = upcomingCalls.filter((c) => c.status === 'upcoming');
    const refundTotal = active.reduce((sum, c) => sum + c.price, 0);
    setPastCalls((prev) => [
      ...active.map((c) => ({ ...c, status: 'cancelled' as const })),
      ...prev,
    ]);
    setUpcomingCalls([]);
    setEarnedOct((e) => Math.max(0, e - refundTotal));
    showToast(
      `All ${active.length} upcoming calls cancelled · ₹${refundTotal.toLocaleString('en-IN')} refunded`
    );
  };

  const handleCopyBookingLink = () => {
    const url = `https://creator.link/${profile.username || 'aisha'}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast(`Copied ${url}`);
  };

  const primaryCall =
    upcomingCalls.find((c) => c.status === 'upcoming' && c.isPrimaryNext) ||
    upcomingCalls.find((c) => c.status === 'upcoming') ||
    null;

  const isAuthModalOpen =
    authStep === 'entry' ||
    authStep === 'password' ||
    authStep === 'create-password' ||
    authStep === 'forgot-password' ||
    authStep === 'reset-sent' ||
    authStep === 'otp';

  const isProfileModalOpen =
    authStep === 'profile' || authStep === 'crop-photo' || authStep === 'upload-error';

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      {/* LANDING + AUTH/PROFILE OVERLAYS */}
      {view === 'landing' && (
        <>
          <LandingPage
            isBlurred={authStep !== 'closed'}
            onOpenAuth={() => {
              setAuthStep('entry');
            }}
          />

          {isAuthModalOpen && (
            <AuthFlowModal
              step={
                authStep as Extract<
                  AuthStep,
                  'entry' | 'password' | 'create-password' | 'forgot-password' | 'reset-sent' | 'otp'
                >
              }
              entryMode={entryMode}
              email={authEmail}
              mobile={authMobile}
              onChangeEntryMode={setEntryMode}
              onChangeEmail={setAuthEmail}
              onChangeMobile={setAuthMobile}
              onStepChange={setAuthStep}
              onLoginSuccess={handleLoginSuccess}
              onClose={() => setAuthStep('closed')}
            />
          )}

          {isProfileModalOpen && (
            <ProfileOnboardingModal
              step={authStep as Extract<AuthStep, 'profile' | 'crop-photo' | 'upload-error'>}
              profile={profile}
              onChangeProfile={setProfile}
              onStepChange={setAuthStep}
              onComplete={handleProfileComplete}
            />
          )}
        </>
      )}

      {/* PAGE 11: WEBSITE THEME BUILDER */}
      {view === 'website-builder' && (
        <WebsiteBuilderStep
          profile={profile}
          onUpdateTheme={(themeColor: ThemeColor, themeFont: ThemeFont) =>
            setProfile((p) => ({ ...p, themeColor, themeFont }))
          }
          onFinish={handleWebsiteFinish}
        />
      )}

      {/* DASHBOARD SHELL (PAGES 39–86) */}
      {view === 'dashboard' && sessionToken && (
        <div className="flex min-h-screen bg-white">
          <Sidebar
            activeTab={activeTab}
            profile={profile}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              if (tab === 'bookings') {
                setBookingsSubView('dashboard');
              }
            }}
            onOpenWebsitePreview={() => setView('website-builder')}
            onSignOut={() => {
              setSessionToken(null);
              setView('landing');
              setAuthStep('closed');
            }}
          />

          {activeTab === 'bookings' ? (
            bookingsSubView === 'availability' ? (
              <AvailabilityPricingPage
                username={profile.username}
                weeklyHours={weeklyHours}
                unavailableDays={unavailableDays}
                bookingRules={bookingRules}
                pricing={pricing}
                timezone={timezone}
                upcomingCalls={upcomingCalls}
                onSaveAll={(saved) => {
                  setWeeklyHours(saved.weeklyHours);
                  setUnavailableDays(saved.unavailableDays);
                  setBookingRules(saved.bookingRules);
                  setPricing(saved.pricing);
                  setTimezone(saved.timezone);
                  setIsFirstTimeSetup(false);
                }}
                onBackToBookings={() => setBookingsSubView('dashboard')}
                onOpenBookingPreview={() => setPublicBookingOpen(true)}
                onCopyBookingLink={handleCopyBookingLink}
              />
            ) : (
              <BookingsHome
                username={profile.username}
                isFirstTimeSetup={isFirstTimeSetup}
                aiBrandAgentEnabled={aiBrandAgentEnabled}
                requests={requests}
                upcomingCalls={upcomingCalls}
                pastCalls={pastCalls}
                callTimingState={callTimingState}
                earnedOct={earnedOct}
                onCompleteSetupStep1={() => setBookingsSubView('availability')}
                onToggleAiAgent={() => setAiBrandAgentEnabled((v) => !v)}
                onOpenAvailability={() => setBookingsSubView('availability')}
                onViewRequestDetails={(req) => setDetailRequest(req)}
                onAcceptRequest={handleAcceptRequest}
                onDeclineRequest={(req) => setDeclineTarget(req)}
                onJoinCall={(call) => setLobbyCall(call)}
                onCancelSingleCall={handleCancelSingleCall}
                onCancelAllCalls={handleCancelAllCalls}
                onOpenBookingPreview={() => setPublicBookingOpen(true)}
                onCopyBookingLink={handleCopyBookingLink}
                onOpenBrandCallModal={() => setShowBrandCallModal(true)}
              />
            )
          ) : (
            <HomePage
              firstName={profile.firstName}
              activeTab={activeTab}
              onGoToBookings={() => {
                setActiveTab('bookings');
                setBookingsSubView('dashboard');
              }}
            />
          )}

          {/* Global Upcoming / Live Call Notification (Pages 78 & 79) */}
          {!isFirstTimeSetup && (
            <GlobalCallToast
              call={primaryCall}
              timingState={callTimingState}
              visible={globalToastVisible && (activeTab !== 'bookings' || callTimingState === 'live')}
              onDismiss={() => setGlobalToastVisible(false)}
              onRemindLater={() => {
                setGlobalToastVisible(false);
                showToast('We will remind you again in 5 minutes');
              }}
              onJoinOrLobby={(call) => setLobbyCall(call)}
            />
          )}
        </div>
      )}

      {/* SIDE PANEL & MODALS */}
      <RequestDetailsDrawer
        request={detailRequest}
        onClose={() => setDetailRequest(null)}
        onAccept={handleAcceptRequest}
        onDecline={(req) => setDeclineTarget(req)}
      />

      <DeclineRequestModal
        request={declineTarget}
        onClose={() => setDeclineTarget(null)}
        onConfirmDecline={(req) => handleConfirmDecline(req)}
      />

      <CallLobbyModal
        call={lobbyCall}
        onClose={() => setLobbyCall(null)}
        onCompleteCall={(call) => {
          setUpcomingCalls((prev) => prev.filter((c) => c.id !== call.id));
          setPastCalls((prev) => [{ ...call, status: 'completed' }, ...prev]);
          setLobbyCall(null);
          showToast(`Call with ${call.name} completed`);
        }}
      />

      <PublicBookingModal
        open={publicBookingOpen}
        creatorName={`${profile.firstName || 'Aanya'} ${profile.lastName || 'Kapoor'}`}
        username={profile.username}
        pricing={pricing}
        onClose={() => setPublicBookingOpen(false)}
        onSubmitNewBooking={(payload) => {
          const newReq: CallRequest = {
            id: `req-${Date.now()}`,
            name: payload.name,
            initial: payload.name[0]?.toUpperCase() || 'A',
            handle: payload.handle,
            type: payload.type,
            callMode: payload.callMode,
            durationMin: payload.durationMin,
            price: payload.price,
            respondInHours: 48,
            dateLabel: 'Sat, Oct 10 · 4:00 – 4:30 PM',
            dateFullLabel: 'Sat, Oct 10 · 4:00 – 4:30 PM IST',
            badgeText: payload.type === 'brand' ? 'Brand inquiry' : 'New booking',
            memberSince: 'New request',
            message: payload.message,
            slotKey: '2026-10-10T16:00',
            status: 'pending',
          };
          setRequests((prev) => [newReq, ...prev]);
          setIsFirstTimeSetup(false);
        }}
      />

      {/* Schedule Brand Call Modal */}
      {showBrandCallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Schedule a brand call"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowBrandCallModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!brandNameInput.trim()) return;
              const name = brandNameInput.trim();
              const budget = Math.max(0, Number(brandBudgetInput) || 5000);
              setRequests((prev) => [
                {
                  id: `brand-${Date.now()}`,
                  name,
                  initial: name[0].toUpperCase(),
                  handle: `@${name.toLowerCase().replace(/\s+/g, '')}`,
                  type: 'brand',
                  callMode: 'Video',
                  durationMin: 30,
                  price: budget,
                  respondInHours: 36,
                  dateLabel: 'Mon, Oct 12 · 3:00 – 3:30 PM',
                  dateFullLabel: 'Mon, Oct 12 · 3:00 – 3:30 PM IST',
                  badgeText: 'Brand collab',
                  memberSince: 'Verified Brand',
                  message: 'Interested in a sponsored reel & story integration this month.',
                  slotKey: '2026-10-12T15:00',
                  status: 'pending',
                },
                ...prev,
              ]);
              setBrandNameInput('');
              setShowBrandCallModal(false);
              showToast(`Added brand call request from ${name}`);
            }}
            className="w-full max-w-[400px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-2xl p-6"
          >
            <div className="flex items-start justify-between">
              <h2 className="text-[17px] font-bold text-[#141414]">Schedule a brand call</h2>
              <button
                type="button"
                onClick={() => setShowBrandCallModal(false)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[12.5px] text-[#737373] mt-1">
              Create a brand collab call request directly on your dashboard.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-[#262626] mb-1">
                  Brand name
                </label>
                <input
                  type="text"
                  required
                  value={brandNameInput}
                  onChange={(e) => setBrandNameInput(e.target.value)}
                  placeholder="e.g. Nike"
                  className="w-full h-[40px] px-3 rounded-[9px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#262626] mb-1">
                  Call fee / Budget (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={brandBudgetInput}
                  onChange={(e) => setBrandBudgetInput(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-[9px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBrandCallModal(false)}
                className="h-[36px] px-4 rounded-[8px] border border-[#E2E2E2] text-[12.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-[36px] px-4 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium cursor-pointer"
              >
                Add brand request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* GREEN BOTTOM REFUND / STATUS NUDGE TOAST (Page 57) */}
      {statusBanner && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1B8A5A] text-white px-5 py-2.5 rounded-[12px] shadow-lg flex items-center gap-3 text-[13px] font-medium"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusBanner.message}</span>
          {statusBanner.undoRequestId && (
            <button
              type="button"
              onClick={() => handleUndoDecline(statusBanner.undoRequestId!)}
              className="underline font-semibold hover:text-white/90 ml-1 cursor-pointer"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* COMPACT PROTOTYPE FLOW CONTROLS (for QA / Reviewer Navigation) */}
      <div className="fixed bottom-4 left-4 z-30">
        {demoMenuOpen && (
          <div className="mb-2 w-[250px] bg-white rounded-[14px] border border-[#E5E5E5] shadow-xl p-3 text-[12px] space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#EFEFEF]">
              <span className="font-semibold text-[#141414]">Prototype Flow Jump</span>
              <button
                type="button"
                onClick={() => setDemoMenuOpen(false)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setView('landing');
                  setAuthStep('closed');
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                1. Landing Page
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('landing');
                  setAuthStep('entry');
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                2. Sign In / Sign Up Modal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionToken(generateSessionToken());
                  setView('dashboard');
                  setActiveTab('bookings');
                  setBookingsSubView('dashboard');
                  setIsFirstTimeSetup(true);
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                3. Bookings (First-Time Setup)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionToken(generateSessionToken());
                  setView('dashboard');
                  setActiveTab('bookings');
                  setBookingsSubView('dashboard');
                  setIsFirstTimeSetup(false);
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                4. Bookings (Active Dashboard)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionToken(generateSessionToken());
                  setView('dashboard');
                  setActiveTab('bookings');
                  setBookingsSubView('availability');
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                5. Availability &amp; Pricing
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionToken(generateSessionToken());
                  setView('dashboard');
                  setActiveTab('home');
                  setIsFirstTimeSetup(false);
                  setGlobalToastVisible(true);
                  setDemoMenuOpen(false);
                }}
                className="text-left px-2.5 py-1.5 rounded-[7px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                6. Home + Call Notification
              </button>
            </div>

            <div className="pt-2 border-t border-[#EFEFEF]">
              <p className="text-[11px] font-medium text-[#737373] mb-1.5">Next Call Timing State</p>
              <div className="grid grid-cols-3 gap-1">
                {(['later', 'soon', 'live'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setCallTimingState(st);
                      setGlobalToastVisible(true);
                    }}
                    className={`py-1 rounded-[6px] text-[11px] font-medium capitalize cursor-pointer ${
                      callTimingState === st
                        ? 'bg-[#141414] text-white'
                        : 'bg-[#F3F3F3] text-[#525252]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDemoMenuOpen((o) => !o)}
          className="h-[32px] px-3 rounded-full bg-white/95 border border-[#E2E2E2] shadow-sm hover:border-[#141414] text-[11.5px] font-medium text-[#525252] hover:text-[#141414] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <SlidersHorizontal className="w-3 h-3" />
          Flow Controls
        </button>
      </div>
    </div>
  );
};

export default App;
