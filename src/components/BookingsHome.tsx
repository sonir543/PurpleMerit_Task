import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Calendar,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Handshake,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import { CallRequest, CallTimingState, UpcomingCall } from '../types';

interface BookingsHomeProps {
  username: string;
  isFirstTimeSetup: boolean;
  aiBrandAgentEnabled: boolean;
  requests: CallRequest[];
  upcomingCalls: UpcomingCall[];
  pastCalls: UpcomingCall[];
  callTimingState: CallTimingState;
  earnedOct: number;
  onCompleteSetupStep1: () => void;
  onToggleAiAgent: () => void;
  onOpenAvailability: () => void;
  onViewRequestDetails: (req: CallRequest) => void;
  onAcceptRequest: (req: CallRequest) => void;
  onDeclineRequest: (req: CallRequest) => void;
  onJoinCall: (call: UpcomingCall) => void;
  onCancelSingleCall: (call: UpcomingCall) => void;
  onCancelAllCalls: () => void;
  onOpenBookingPreview: () => void;
  onCopyBookingLink: () => void;
  onOpenBrandCallModal: () => void;
}

export const BookingsHome: React.FC<BookingsHomeProps> = ({
  username,
  isFirstTimeSetup,
  aiBrandAgentEnabled,
  requests,
  upcomingCalls,
  pastCalls,
  callTimingState,
  earnedOct,
  onCompleteSetupStep1,
  onToggleAiAgent,
  onOpenAvailability,
  onViewRequestDetails,
  onAcceptRequest,
  onDeclineRequest,
  onJoinCall,
  onCancelSingleCall,
  onCancelAllCalls,
  onOpenBookingPreview,
  onCopyBookingLink,
  onOpenBrandCallModal,
}) => {
  const [audienceFilter, setAudienceFilter] = useState<'all' | 'brands' | 'fans'>('all');
  const [showPastCalls, setShowPastCalls] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCancelAllModal, setShowCancelAllModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedUpcomingDetail, setSelectedUpcomingDetail] = useState<UpcomingCall | null>(null);

  const pendingRequests = requests.filter((r) => {
    if (r.status !== 'pending') return false;
    if (audienceFilter === 'brands') return r.type === 'brand';
    if (audienceFilter === 'fans') return r.type === 'fan';
    return true;
  });

  const activeUpcoming = upcomingCalls.filter((c) => {
    if (c.status !== 'upcoming') return false;
    if (audienceFilter === 'brands') return c.type === 'brand';
    if (audienceFilter === 'fans') return c.type === 'fan';
    return true;
  });

  const primaryCall =
    upcomingCalls.find((c) => c.status === 'upcoming' && c.isPrimaryNext) ||
    upcomingCalls.find((c) => c.status === 'upcoming') ||
    null;

  const bookingSlug = username || 'aisha';

  // PAGE 39: FIRST-TIME EMPTY / SETUP STATE
  if (isFirstTimeSetup) {
    const stepsDone = aiBrandAgentEnabled ? 1 : 0;
    return (
      <div className="flex-1 bg-white min-h-screen">
        <div className="max-w-[1060px] mx-auto px-6 sm:px-10 pt-8 pb-16">
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#141414]">Bookings</h1>
          <p className="text-[13.5px] text-[#737373] mt-0.5">
            Get booked for 1:1 calls by fans and brands.
          </p>

          {/* Hero Card (Page 39) */}
          <div className="mt-6 rounded-[18px] bg-[#171717] text-white p-8 sm:p-10 relative overflow-hidden grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-center">
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.12em] uppercase text-[#9CA3AF]">
                BOOKINGS · 1:1 CALLS
              </p>
              <h2 className="text-[30px] sm:text-[34px] font-bold leading-[1.15] tracking-[-0.025em] mt-3">
                Get paid for your time, and let brands come to you
              </h2>
              <p className="text-[13.5px] leading-[1.55] text-[#B3B3B3] mt-3.5 max-w-[440px]">
                Fans book paid video or voice calls with you. Brands book calls to talk collabs. You
                set the hours and prices — and approve every request.
              </p>

              <button
                type="button"
                onClick={onCompleteSetupStep1}
                className="mt-6 h-[42px] px-5 rounded-[10px] bg-white hover:bg-[#F3F3F3] text-[#141414] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                Set up bookings
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <p className="mt-4 text-[11.5px] text-[#8E8E8E]">
                Takes about 3 minutes. Nothing goes live until you share your link.
              </p>
            </div>

            {/* Decorative Concentric Circles + Floating Card */}
            <div className="relative flex flex-col items-center justify-center py-6">
              <div className="absolute w-[280px] h-[280px] rounded-full border border-white/10 pointer-events-none" />
              <div className="absolute w-[200px] h-[200px] rounded-full border border-white/10 pointer-events-none" />

              <div className="relative z-10 w-full max-w-[270px] bg-white text-[#141414] rounded-[14px] p-4 shadow-2xl rotate-[-2deg]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#F2F2F2] text-[11px] font-semibold text-[#525252] flex items-center justify-center">
                      P
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold">Priya Sharma</p>
                      <p className="text-[10px] text-[#737373]">Video · 30 min · Thu 4:00 PM</p>
                    </div>
                  </div>
                  <span className="text-[12.5px] font-bold">₹1,500</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <span className="h-[28px] rounded-[7px] border border-[#E5E5E5] text-[11px] font-medium flex items-center justify-center text-[#525252]">
                    Decline
                  </span>
                  <span className="h-[28px] rounded-[7px] bg-[#141414] text-white text-[11px] font-medium flex items-center justify-center">
                    Accept
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-5 bg-white text-[#141414] rounded-full px-3.5 py-1.5 text-[11px] font-medium shadow-lg inline-flex items-center gap-1.5">
                <Handshake className="w-3.5 h-3.5 text-[#525252]" />
                Nike wants a collab call
              </div>
            </div>
          </div>

          {/* GET STARTED Card (Page 39) */}
          <div className="mt-5 rounded-[16px] border border-[#EAEAEA] bg-white overflow-hidden">
            <div className="px-6 py-3.5 border-b border-[#EFEFEF] flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#737373]">
                GET STARTED · 2 STEPS + 1 OPTIONAL
              </span>
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <span
                    className={`w-4 h-1 rounded-full ${
                      stepsDone >= 1 ? 'bg-[#141414]' : 'bg-[#E5E5E5]'
                    }`}
                  />
                  <span className="w-4 h-1 rounded-full bg-[#E5E5E5]" />
                </div>
                <span className="text-[11.5px] text-[#737373]">{stepsDone} of 2 done</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EFEFEF]">
              {/* Step 1 */}
              <div className="p-6">
                <span className="w-6 h-6 rounded-[6px] bg-[#F3F3F3] text-[11.5px] font-semibold text-[#525252] inline-flex items-center justify-center">
                  1
                </span>
                <h3 className="text-[15px] font-semibold text-[#141414] mt-3.5">
                  Set your hours &amp; prices
                </h3>
                <p className="text-[12.5px] text-[#737373] mt-1 leading-[1.45]">
                  Pick when people can book you and what each call costs — all on one page.
                </p>
                <button
                  type="button"
                  onClick={onCompleteSetupStep1}
                  className="mt-4 h-[36px] px-4 rounded-[8px] bg-[#141414] hover:bg-[#262626] text-white text-[12.5px] font-medium inline-flex items-center gap-2 cursor-pointer"
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  Set hours &amp; prices
                </button>
              </div>

              {/* Step 2 */}
              <div className="p-6">
                <span className="w-6 h-6 rounded-[6px] bg-[#F3F3F3] text-[11.5px] font-semibold text-[#525252] inline-flex items-center justify-center">
                  2
                </span>
                <div className="mt-3.5 flex items-center gap-2">
                  <h3 className="text-[15px] font-semibold text-[#141414]">
                    Let AI take brand calls
                  </h3>
                  <span className="px-2 py-0.5 rounded-[5px] bg-[#F3F3F3] text-[10.5px] font-medium text-[#737373]">
                    Optional
                  </span>
                </div>
                <p className="text-[12.5px] text-[#737373] mt-1 leading-[1.45]">
                  Your AI agent talks in your voice, finds out budget and timeline, and sends you a
                  summary.
                </p>
                <button
                  type="button"
                  onClick={onToggleAiAgent}
                  className="mt-4 h-[34px] px-3.5 rounded-[8px] border border-[#E2E2E2] hover:border-[#141414] text-[12px] font-medium text-[#141414] cursor-pointer"
                >
                  {aiBrandAgentEnabled ? 'AI Brand Agent Active ✓' : 'Enable AI Brand Agent'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PAGES 44–58: ACTIVE BOOKINGS DASHBOARD
  return (
    <div className="flex-1 bg-white min-h-screen pb-16">
      <div className="max-w-[1140px] mx-auto px-6 sm:px-10 pt-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#141414]">Bookings</h1>
            <p className="text-[13.5px] text-[#737373] mt-0.5">
              Manage 1:1 call requests from fans and brands, and your upcoming calls.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAvailability}
              className="h-[38px] px-4 rounded-[10px] border border-[#E2E2E2] hover:border-[#141414] bg-white text-[12.5px] font-medium text-[#141414] inline-flex items-center gap-2 cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#525252]" />
              Manage availability &amp; Pricing
            </button>
            <button
              type="button"
              onClick={onOpenBrandCallModal}
              className="h-[38px] px-4 rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[12.5px] font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Handshake className="w-3.5 h-3.5" />
              Schedule a brand call
            </button>
          </div>
        </div>

        {/* 4 KPI CARDS (Pages 44, 45, 46, 57) */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total live streams', value: '1,000', delta: '+12' },
            { label: 'Total video calls', value: '1,000', delta: '+12' },
            { label: 'Total audio calls', value: '1,000', delta: '+12' },
            { label: 'Total bookings', value: '1,000', delta: '+12' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-[14px] border border-[#EAEAEA] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="rounded-[10px] bg-[#F8F8F9] px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#737373]">
                  <Radio className="w-3.5 h-3.5 text-[#7C3AED]" />
                  {kpi.label}
                </p>
                <p className="text-[20px] font-bold text-[#141414] mt-1">{kpi.value}</p>
              </div>
              <p className="mt-2.5 px-1 flex items-center gap-1.5 text-[12px] text-[#525252]">
                <TrendingUp className="w-3.5 h-3.5 text-[#16A34A]" />
                <span className="font-semibold text-[#15803D]">{kpi.delta}</span>
                <span>from last week</span>
              </p>
            </div>
          ))}
        </div>

        {/* Filter Row + Past Calls (Pages 44, 48, 50) */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="inline-flex items-center bg-[#F4F4F5] p-1 rounded-[10px] gap-1">
            {(['all', 'brands', 'fans'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setAudienceFilter(tab)}
                className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                  audienceFilter === tab
                    ? 'bg-[#141414] text-white'
                    : 'text-[#525252] hover:text-[#141414]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowPastCalls((v) => !v)}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#525252] hover:text-[#141414] cursor-pointer"
          >
            {showPastCalls ? 'Back to active calls' : 'Past calls'}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* MAIN 2-COLUMN BODY */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-6 items-start">
          {/* LEFT COLUMN: REQUESTS + UPCOMING (OR PAST CALLS) */}
          <div className="space-y-6">
            {showPastCalls ? (
              <section className="rounded-[16px] border border-[#EAEAEA] bg-white p-5">
                <h2 className="text-[14px] font-semibold text-[#141414] mb-3">
                  Past &amp; Cancelled Calls ({pastCalls.length})
                </h2>
                {pastCalls.length === 0 ? (
                  <p className="text-[13px] text-[#737373]">No past calls yet.</p>
                ) : (
                  <div className="divide-y divide-[#F2F2F2]">
                    {pastCalls.map((c) => (
                      <div key={c.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#141414]">{c.name}</p>
                          <p className="text-[12px] text-[#737373]">
                            {c.timeRange} · {c.callMode} · {c.durationMin} min · ₹
                            {c.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#F3F3F3] text-[11px] font-medium text-[#525252] capitalize">
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                {/* NEEDS YOUR RESPONSE */}
                <section>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#525252]">
                        NEEDS YOUR RESPONSE
                      </h2>
                      <span className="px-2 py-0.5 rounded-[6px] bg-[#EFEFEF] text-[11px] font-semibold text-[#141414]">
                        {pendingRequests.length}
                      </span>
                    </div>
                    <span className="text-[11.5px] text-[#8E8E8E]">
                      Unanswered requests expire after 48h, or 2h before the call
                    </span>
                  </div>

                  {pendingRequests.length === 0 ? (
                    <div className="rounded-[14px] border border-[#EAEAEA] p-6 text-center text-[13px] text-[#737373]">
                      You&apos;re all caught up — no pending requests right now.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {pendingRequests.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-[16px] border border-[#EAEAEA] hover:border-[#D4D4D4] bg-white p-5 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#F2F2F2] text-[#525252] text-[13px] font-semibold flex items-center justify-center shrink-0">
                                {req.initial}
                              </div>
                              <div>
                                <div className="flex items-center flex-wrap gap-2">
                                  <span className="text-[14.5px] font-semibold text-[#141414]">
                                    {req.name}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11.5px] text-[#737373]">
                                    {req.callMode === 'Video' ? (
                                      <Video className="w-3 h-3" />
                                    ) : (
                                      <Phone className="w-3 h-3" />
                                    )}
                                    {req.callMode} · {req.durationMin} min
                                  </span>
                                </div>
                                <p className="text-[12px] text-[#8E8E8E] mt-0.5">
                                  {req.handle} · {req.badgeText}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <p className="text-[15px] font-bold text-[#141414]">
                                ₹{req.price.toLocaleString('en-IN')}
                              </p>
                              <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[11px] font-medium text-[#B45309]">
                                <Clock className="w-3 h-3" />
                                Respond in {req.respondInHours}h
                              </span>
                            </div>
                          </div>

                          {/* Date row */}
                          <p className="mt-3.5 flex items-center gap-2 text-[12.5px] font-medium text-[#262626]">
                            <Calendar className="w-3.5 h-3.5 text-[#737373]" />
                            {req.dateLabel}
                          </p>

                          {/* Overlap warning banner (Page 46 & 48) */}
                          {req.overlapNote && (
                            <div className="mt-2.5 rounded-[8px] bg-[#F5F5F5] px-3 py-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-[#525252]">
                              <Clock className="w-3 h-3 text-[#737373]" />
                              <span>{req.overlapNote}</span>
                            </div>
                          )}

                          {/* Quote */}
                          {req.message && (
                            <p className="mt-2.5 text-[12.5px] text-[#525252] line-clamp-1">
                              &ldquo;{req.message}&rdquo;
                            </p>
                          )}

                          {/* Actions */}
                          <div className="mt-4 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => onViewRequestDetails(req)}
                              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#141414] hover:underline cursor-pointer"
                            >
                              View details
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onDeclineRequest(req)}
                                className="h-[34px] px-4 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[12.5px] font-medium text-[#141414] cursor-pointer"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => onAcceptRequest(req)}
                                className="h-[34px] px-4 rounded-[8px] bg-[#141414] hover:bg-[#262626] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Accept
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* UPCOMING SECTION */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <h2 className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#525252]">
                      UPCOMING
                    </h2>
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#EFEFEF] text-[11px] font-semibold text-[#141414]">
                      {activeUpcoming.length}
                    </span>
                  </div>

                  {activeUpcoming.length === 0 ? (
                    <div className="rounded-[14px] border border-[#EAEAEA] p-6 text-center text-[13px] text-[#737373]">
                      No upcoming calls scheduled.
                    </div>
                  ) : (
                    <>
                      <div className="rounded-[16px] border border-[#EAEAEA] bg-white divide-y divide-[#F2F2F2]">
                        {activeUpcoming.map((call) => {
                          const isPrimary = call.isPrimaryNext;
                          return (
                            <div
                              key={call.id}
                              className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 relative"
                            >
                              <div className="flex items-center gap-3.5">
                                {/* Date Badge */}
                                <div
                                  className={`w-[44px] h-[44px] rounded-[10px] flex flex-col items-center justify-center shrink-0 ${
                                    call.dayOfWeek === 'TODAY'
                                      ? 'bg-[#141414] text-white'
                                      : 'bg-[#F5F5F5] text-[#141414]'
                                  }`}
                                >
                                  <span
                                    className={`text-[9px] font-semibold uppercase ${
                                      call.dayOfWeek === 'TODAY'
                                        ? 'text-[#D4D4D4]'
                                        : 'text-[#8E8E8E]'
                                    }`}
                                  >
                                    {call.dayOfWeek}
                                  </span>
                                  <span className="text-[15px] font-bold leading-tight">
                                    {call.dayNumber}
                                  </span>
                                </div>

                                <div className="w-8 h-8 rounded-full bg-[#F2F2F2] text-[#525252] text-[12px] font-semibold flex items-center justify-center shrink-0">
                                  {call.initial}
                                </div>

                                <div>
                                  <p className="text-[13.5px] font-semibold text-[#141414]">
                                    {call.name}
                                  </p>
                                  <p className="text-[12px] text-[#737373] flex items-center gap-1.5 mt-0.5">
                                    {call.callMode === 'Video' ? (
                                      <Video className="w-3 h-3" />
                                    ) : (
                                      <Phone className="w-3 h-3" />
                                    )}
                                    <span>
                                      {call.timeRange} · {call.callMode} · {call.durationMin} min · ₹
                                      {call.price.toLocaleString('en-IN')}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              {/* Right status / buttons (Pages 44, 45, 46) */}
                              <div className="flex items-center gap-2.5 ml-auto">
                                {isPrimary ? (
                                  <>
                                    {callTimingState === 'later' && (
                                      <span className="inline-flex items-center gap-1 text-[12px] text-[#737373]">
                                        <Clock className="w-3.5 h-3.5" />
                                        Starts in 2h 15m
                                      </span>
                                    )}
                                    {callTimingState === 'soon' && (
                                      <>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#15803D] text-[11.5px] font-medium">
                                          <Clock className="w-3 h-3" />
                                          Starts in 8 min
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => onJoinCall(call)}
                                          className="h-[32px] px-3.5 rounded-[8px] bg-[#141414] hover:bg-[#262626] text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Video className="w-3.5 h-3.5" />
                                          Join
                                        </button>
                                      </>
                                    )}
                                    {callTimingState === 'live' && (
                                      <>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] text-[11.5px] font-medium">
                                          <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                                          Live
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => onJoinCall(call)}
                                          className="h-[32px] px-3.5 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Video className="w-3.5 h-3.5" />
                                          Join now
                                        </button>
                                      </>
                                    )}
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedUpcomingDetail(call)}
                                    className="h-[32px] px-3.5 rounded-[8px] border border-[#E2E2E2] hover:border-[#141414] text-[12px] font-medium text-[#141414] cursor-pointer"
                                  >
                                    Details
                                  </button>
                                )}

                                {/* Kebab menu */}
                                <div className="relative">
                                  <button
                                    type="button"
                                    aria-label={`More actions for ${call.name}`}
                                    onClick={() =>
                                      setOpenMenuId((id) => (id === call.id ? null : call.id))
                                    }
                                    className="p-1.5 rounded-[6px] text-[#737373] hover:bg-[#F5F5F5] hover:text-[#141414] cursor-pointer"
                                  >
                                    <MoreHorizontal className="w-4 h-4" />
                                  </button>
                                  {openMenuId === call.id && (
                                    <div className="absolute right-0 top-full mt-1 w-[160px] bg-white rounded-[10px] border border-[#E5E5E5] shadow-lg p-1 z-20">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setSelectedUpcomingDetail(call);
                                        }}
                                        className="w-full text-left px-3 py-1.5 rounded-[6px] text-[12px] text-[#262626] hover:bg-[#F5F5F5] cursor-pointer"
                                      >
                                        View call details
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          onCancelSingleCall(call);
                                        }}
                                        className="w-full text-left px-3 py-1.5 rounded-[6px] text-[12px] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                                      >
                                        Cancel &amp; refund
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* CANCEL ALL UPCOMING CALLS BUTTON (Page 58) */}
                      <div className="mt-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setShowCancelAllModal(true)}
                          className="h-[40px] px-5 rounded-[10px] bg-[#E85454] hover:bg-[#DC2626] text-white text-[13px] font-medium shadow-xs transition-colors cursor-pointer"
                        >
                          Cancel all upcoming calls
                        </button>
                      </div>
                    </>
                  )}
                </section>
              </>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* Summary Metrics Grid (Page 48 & 57) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[14px] border border-[#EAEAEA] bg-white p-4">
                <div className="flex items-center gap-1.5 text-[11.5px] text-[#737373]">
                  <Bell className="w-3.5 h-3.5" />
                  <span>Needs your response</span>
                </div>
                <p className="text-[22px] font-bold text-[#141414] mt-2">
                  {String(pendingRequests.length).padStart(2, '0')}
                </p>
                <p className="text-[11px] text-[#8E8E8E] mt-1">
                  {pendingRequests.filter((r) => r.type === 'fan').length} from fans ·{' '}
                  {pendingRequests.filter((r) => r.type === 'brand').length} from brands
                </p>
              </div>

              <div className="rounded-[14px] border border-[#EAEAEA] bg-white p-4">
                <div className="flex items-center gap-1.5 text-[11.5px] text-[#737373]">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Upcoming this week</span>
                </div>
                <p className="text-[22px] font-bold text-[#141414] mt-2">
                  {String(activeUpcoming.length).padStart(2, '0')}
                </p>
                <p className="text-[11px] text-[#8E8E8E] mt-1">
                  {primaryCall ? `Next: Today, ${primaryCall.startTimeShort}` : 'No calls left'}
                </p>
              </div>
            </div>

            {/* Earned from calls card (Page 48 & 57) */}
            <div className="rounded-[14px] border border-[#EAEAEA] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] text-[#737373]">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Earned from calls · Oct</span>
              </div>
              <p className="text-[24px] font-bold text-[#141414] mt-1.5">
                ₹{earnedOct.toLocaleString('en-IN')}
              </p>
              <p className="text-[11.5px] text-[#737373] mt-0.5">+18% vs September</p>
            </div>

            {/* Next Call Dark Card (Pages 44, 45, 46, 57, 58) */}
            {primaryCall && (
              <div className="rounded-[16px] bg-[#171717] text-white p-5">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                      callTimingState === 'live'
                        ? 'bg-[#7F1D1D] text-[#FCA5A5]'
                        : 'bg-[#2C2C2C] text-[#D4D4D4]'
                    }`}
                  >
                    {callTimingState === 'live' ? 'Live now' : 'Next call'}
                  </span>
                  <span className="text-[12px] text-[#A3A3A3]">
                    {callTimingState === 'later'
                      ? 'in 2h 15m'
                      : callTimingState === 'soon'
                        ? 'in 8 min'
                        : 'Started 2 min ago'}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#2E2E2E] text-[13px] font-semibold flex items-center justify-center shrink-0">
                    {primaryCall.initial}
                  </div>
                  <div>
                    <p className="text-[14.5px] font-semibold">{primaryCall.name}</p>
                    <p className="text-[11.5px] text-[#A3A3A3]">
                      Today · {primaryCall.startTimeShort} · {primaryCall.callMode} ·{' '}
                      {primaryCall.durationMin} min
                    </p>
                  </div>
                </div>

                {callTimingState === 'later' && (
                  <>
                    <button
                      type="button"
                      disabled
                      className="mt-4 w-full h-[40px] rounded-[10px] bg-[#262626] text-[#A3A3A3] text-[13px] font-medium cursor-not-allowed"
                    >
                      {primaryCall.opensAtLabel || 'Opens at 3:50 PM'}
                    </button>
                    <p className="mt-2.5 text-[11px] text-[#737373]">
                      You can join 10 minutes before the call.
                    </p>
                  </>
                )}

                {callTimingState === 'soon' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onJoinCall(primaryCall)}
                      className="mt-4 w-full h-[40px] rounded-[10px] bg-white hover:bg-[#F3F3F3] text-[#141414] text-[13px] font-semibold cursor-pointer"
                    >
                      Join call
                    </button>
                    <p className="mt-2.5 text-[11px] text-[#737373]">
                      Check your camera and mic in the lobby before{' '}
                      {primaryCall.name.split(' ')[0]} joins.
                    </p>
                  </>
                )}

                {callTimingState === 'live' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onJoinCall(primaryCall)}
                      className="mt-4 w-full h-[40px] rounded-[10px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Join now
                    </button>
                    <p className="mt-2.5 text-[11px] text-[#A3A3A3]">
                      {primaryCall.name.split(' ')[0]} is waiting for you.
                    </p>
                  </>
                )}
              </div>
            )}

            {/* AI Agent Brand Summary Card */}
            <div className="rounded-[14px] border border-[#EAEAEA] bg-white p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#525252] shrink-0 mt-0.5" />
                <p className="text-[12.5px] font-medium text-[#141414] leading-[1.4]">
                  Your AI agent spoke with 2 brands — Zomato and Lenskart
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAiModal(true)}
                className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#141414] shrink-0 hover:underline cursor-pointer"
              >
                View all
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Your Booking Link Card (Page 50) */}
            <div className="rounded-[14px] border border-[#EAEAEA] bg-white p-4">
              <p className="text-[13.5px] font-semibold text-[#141414]">Your booking link</p>
              <p className="text-[11.5px] text-[#737373] mt-1 leading-[1.45]">
                One link for everyone — bio, stories, emails, media kit. Fans and brands book from
                the same hours and tell us who they are when booking.
              </p>

              <div className="mt-3 rounded-[10px] bg-[#F7F7F7] px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[#262626] truncate">
                  creator.link/{bookingSlug}
                </span>
                <button
                  type="button"
                  onClick={onCopyBookingLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-white border border-[#E5E5E5] hover:border-[#141414] text-[11.5px] font-medium text-[#141414] cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  Copy
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenBookingPreview}
                className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#141414] hover:underline cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                Preview booking page
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CANCEL ALL UPCOMING CALLS CONFIRMATION MODAL (Page 58 & 62) */}
      {showCancelAllModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cancel all upcoming calls"
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[420px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-2xl p-6">
            <div className="flex items-start justify-between">
              <h2 className="text-[17px] font-bold text-[#141414]">
                Cancel all {activeUpcoming.length} upcoming calls?
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowCancelAllModal(false)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#737373] mt-2 leading-[1.5]">
              Every caller will receive an automatic full refund and your booking link so they can
              reschedule when you&apos;re available again.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowCancelAllModal(false)}
                className="h-[38px] px-4 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[13px] font-medium text-[#141414] cursor-pointer"
              >
                Keep calls
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelAllModal(false);
                  onCancelAllCalls();
                }}
                className="h-[38px] px-4 rounded-[8px] bg-[#E85454] hover:bg-[#DC2626] text-white text-[13px] font-medium cursor-pointer"
              >
                Cancel all &amp; refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPCOMING CALL DETAILS MODAL */}
      {selectedUpcomingDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Upcoming call details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedUpcomingDetail(null);
          }}
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[400px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-2xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-[#141414]">
                  {selectedUpcomingDetail.name}
                </h2>
                <p className="text-[12.5px] text-[#737373] mt-0.5">
                  {selectedUpcomingDetail.callMode} · {selectedUpcomingDetail.durationMin} min · ₹
                  {selectedUpcomingDetail.price.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUpcomingDetail(null)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 rounded-[12px] bg-[#F7F7F7] p-3.5 text-[12.5px] text-[#262626] space-y-1">
              <p>
                <span className="text-[#737373]">Schedule:</span>{' '}
                {selectedUpcomingDetail.dayOfWeek} {selectedUpcomingDetail.dayNumber} ·{' '}
                {selectedUpcomingDetail.timeRange}
              </p>
              <p>
                <span className="text-[#737373]">Payment status:</span> Confirmed &amp; held in
                escrow
              </p>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = selectedUpcomingDetail;
                  setSelectedUpcomingDetail(null);
                  onCancelSingleCall(target);
                }}
                className="h-[36px] px-3.5 rounded-[8px] border border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] text-[12.5px] font-medium cursor-pointer"
              >
                Cancel &amp; refund
              </button>
              <button
                type="button"
                onClick={() => setSelectedUpcomingDetail(null)}
                className="h-[36px] px-4 rounded-[8px] bg-[#141414] text-white text-[12.5px] font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI AGENT BRAND SUMMARIES MODAL */}
      {showAiModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AI Brand Call Summaries"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAiModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[460px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-2xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-[#141414]">AI Agent Brand Summaries</h2>
                <p className="text-[12px] text-[#737373] mt-0.5">
                  Your AI agent screened 2 brand inquiries for budget &amp; timeline.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {[
                {
                  brand: 'Zomato',
                  budget: '₹45,000',
                  timeline: 'Oct 18 – Oct 30',
                  summary: '2 Reels + 1 Story set for Diwali snacking campaign.',
                },
                {
                  brand: 'Lenskart',
                  budget: '₹60,000',
                  timeline: 'Nov 1 – Nov 15',
                  summary: 'Product launch try-on reel + studio photoshoot usage rights.',
                },
              ].map((b) => (
                <div key={b.brand} className="rounded-[12px] border border-[#EAEAEA] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#141414]">{b.brand}</span>
                    <span className="text-[12.5px] font-bold text-[#15803D]">{b.budget}</span>
                  </div>
                  <p className="text-[11.5px] text-[#737373] mt-0.5">Timeline: {b.timeline}</p>
                  <p className="text-[12.5px] text-[#404040] mt-2">{b.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
