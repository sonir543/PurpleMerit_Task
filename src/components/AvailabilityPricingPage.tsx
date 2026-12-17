import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Globe,
  Plus,
  Shield,
  X,
} from 'lucide-react';
import {
  BookingRules,
  CallPricing,
  DayAvailability,
  DayName,
  TimeSlot,
  UnavailableRange,
  UpcomingCall,
} from '../types';
import {
  DEFAULT_BOOKING_RULES,
  TIME_SLOT_OPTIONS,
  TIMEZONE_OPTIONS,
} from '../data/mockData';
import {
  clampPrice,
  hasSlotOverlap,
  isEndAfterStart,
  parseTimeToMinutes,
  sanitizeText,
} from '../utils/security';

interface AvailabilityPricingPageProps {
  username: string;
  weeklyHours: DayAvailability[];
  unavailableDays: UnavailableRange[];
  bookingRules: BookingRules;
  pricing: CallPricing;
  timezone: string;
  upcomingCalls: UpcomingCall[];
  onSaveAll: (data: {
    weeklyHours: DayAvailability[];
    unavailableDays: UnavailableRange[];
    bookingRules: BookingRules;
    pricing: CallPricing;
    timezone: string;
  }) => void;
  onBackToBookings: () => void;
  onOpenBookingPreview: () => void;
  onCopyBookingLink: () => void;
}

function formatSlotRange(slot: TimeSlot): string {
  // Match Figma compact formatting: "3:00 – 6:00 PM" when both share AM/PM, else "10:00 AM – 1:00 PM"
  const startParts = slot.start.split(' ');
  const endParts = slot.end.split(' ');
  if (startParts[1] && endParts[1] && startParts[1] === endParts[1]) {
    return `${startParts[0]} – ${slot.end}`;
  }
  return `${slot.start} – ${slot.end}`;
}

function slotsSignature(day: DayAvailability): string {
  if (!day.enabled || day.slots.length === 0) return 'UNAVAILABLE';
  return day.slots.map((s) => `${s.start}-${s.end}`).join('|');
}

export const AvailabilityPricingPage: React.FC<AvailabilityPricingPageProps> = ({
  username,
  weeklyHours: savedHours,
  unavailableDays: savedUnavailable,
  bookingRules: savedRules,
  pricing: savedPricing,
  timezone: savedTimezone,
  upcomingCalls,
  onSaveAll,
  onBackToBookings,
  onOpenBookingPreview,
  onCopyBookingLink,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'availability' | 'pricing'>('availability');
  const [draftHours, setDraftHours] = useState<DayAvailability[]>(savedHours);
  const [draftUnavailable, setDraftUnavailable] = useState<UnavailableRange[]>(savedUnavailable);
  const [draftRules, setDraftRules] = useState<BookingRules>(savedRules);
  const [draftPricing, setDraftPricing] = useState<CallPricing>(savedPricing);
  const [draftTimezone, setDraftTimezone] = useState<string>(savedTimezone);

  const [isSaving, setIsSaving] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Inline "+ Add slot" state (Page 70)
  const [addingForDay, setAddingForDay] = useState<DayName | null>(null);
  const [newSlotStart, setNewSlotStart] = useState<string>('7:00 PM');
  const [newSlotEnd, setNewSlotEnd] = useState<string>('9:00 PM');
  const [openTimeMenu, setOpenTimeMenu] = useState<'start' | 'end' | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);

  // Copy popover state (Pages 71 & 72)
  const [copySourceDay, setCopySourceDay] = useState<DayName | null>(null);
  const [copyTargets, setCopyTargets] = useState<Set<DayName>>(new Set());

  // Add unavailable days modal (Page 86)
  const [showUnavailModal, setShowUnavailModal] = useState(false);
  const [rangeStartDay, setRangeStartDay] = useState<number>(20);
  const [rangeEndDay, setRangeEndDay] = useState<number | null>(22);
  const [unavailNote, setUnavailNote] = useState<string>('Goa shoot');

  // Unsaved changes modals (Pages 74 & 77)
  const [unsavedPrompt, setUnsavedPrompt] = useState<'switch-tab' | 'leave-page' | null>(null);

  const isDirty = useMemo(() => {
    return (
      JSON.stringify(draftHours) !== JSON.stringify(savedHours) ||
      JSON.stringify(draftUnavailable) !== JSON.stringify(savedUnavailable) ||
      JSON.stringify(draftRules) !== JSON.stringify(savedRules) ||
      JSON.stringify(draftPricing) !== JSON.stringify(savedPricing) ||
      draftTimezone !== savedTimezone
    );
  }, [
    draftHours,
    savedHours,
    draftUnavailable,
    savedUnavailable,
    draftRules,
    savedRules,
    draftPricing,
    savedPricing,
    draftTimezone,
  ]);

  const handleSave = (callback?: () => void) => {
    setIsSaving(true);
    window.setTimeout(() => {
      onSaveAll({
        weeklyHours: draftHours,
        unavailableDays: draftUnavailable,
        bookingRules: draftRules,
        pricing: draftPricing,
        timezone: draftTimezone,
      });
      setIsSaving(false);
      setShowSavedToast(true);
      window.setTimeout(() => setShowSavedToast(false), 3800);
      if (callback) callback();
    }, 350);
  };

  const handleTabSwitch = (target: 'availability' | 'pricing') => {
    if (target === activeSubTab) return;
    if (activeSubTab === 'availability' && target === 'pricing' && isDirty) {
      setUnsavedPrompt('switch-tab');
      return;
    }
    setActiveSubTab(target);
  };

  const handleBackClick = () => {
    if (isDirty) {
      setUnsavedPrompt('leave-page');
      return;
    }
    onBackToBookings();
  };

  const toggleDayEnabled = (dayName: DayName) => {
    setDraftHours((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d;
        const nextEnabled = !d.enabled;
        return {
          ...d,
          enabled: nextEnabled,
          slots:
            nextEnabled && d.slots.length === 0
              ? [{ id: `${dayName.toLowerCase()}-${Date.now()}`, start: '10:00 AM', end: '5:00 PM' }]
              : d.slots,
        };
      })
    );
  };

  const removeSlot = (dayName: DayName, slotId: string) => {
    setDraftHours((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d;
        const nextSlots = d.slots.filter((s) => s.id !== slotId);
        return {
          ...d,
          slots: nextSlots,
          enabled: nextSlots.length > 0 ? d.enabled : false,
        };
      })
    );
  };

  const openAddSlot = (dayName: DayName) => {
    setAddingForDay(dayName);
    setNewSlotStart('7:00 PM');
    setNewSlotEnd('9:00 PM');
    setOpenTimeMenu(null);
    setSlotError(null);
  };

  const isTimeInUseForDay = (dayName: DayName, timeLabel: string): boolean => {
    const dayObj = draftHours.find((d) => d.day === dayName);
    if (!dayObj) return false;
    const mins = parseTimeToMinutes(timeLabel);
    return dayObj.slots.some((slot) => {
      const s = parseTimeToMinutes(slot.start);
      const e = parseTimeToMinutes(slot.end);
      return mins >= s && mins <= e;
    });
  };

  const confirmAddSlot = (dayName: DayName) => {
    const dayObj = draftHours.find((d) => d.day === dayName);
    if (!dayObj) return;
    if (!isEndAfterStart(newSlotStart, newSlotEnd)) {
      setSlotError('End time must be after start time.');
      return;
    }
    if (hasSlotOverlap(dayObj.slots, { start: newSlotStart, end: newSlotEnd })) {
      setSlotError('This range overlaps with your existing hours.');
      return;
    }
    setSlotError(null);
    setDraftHours((prev) =>
      prev.map((d) =>
        d.day === dayName
          ? {
              ...d,
              enabled: true,
              slots: [
                ...d.slots,
                { id: `${dayName.toLowerCase()}-${Date.now()}`, start: newSlotStart, end: newSlotEnd },
              ],
            }
          : d
      )
    );
    setAddingForDay(null);
    setOpenTimeMenu(null);
  };

  const openCopyPopover = (dayName: DayName) => {
    const source = draftHours.find((d) => d.day === dayName);
    if (!source) return;
    const srcSig = slotsSignature(source);
    const defaultTargets = new Set<DayName>();
    draftHours.forEach((d) => {
      if (d.day !== dayName && d.enabled && slotsSignature(d) !== srcSig) {
        defaultTargets.add(d.day);
      }
    });
    setCopySourceDay(dayName);
    setCopyTargets(defaultTargets);
  };

  const applyCopyHours = () => {
    if (!copySourceDay) return;
    const source = draftHours.find((d) => d.day === copySourceDay);
    if (!source) return;
    setDraftHours((prev) =>
      prev.map((d) => {
        if (!copyTargets.has(d.day)) return d;
        return {
          ...d,
          enabled: source.enabled,
          slots: source.slots.map((s, idx) => ({
            ...s,
            id: `${d.day.toLowerCase()}-copy-${Date.now()}-${idx}`,
          })),
        };
      })
    );
    setCopySourceDay(null);
  };

  // Unavailable days calendar helpers (Oct 2026 starts on Thursday: Mo=1..Su=7 -> offset 3)
  const octoberDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const blockedOctDays = useMemo(() => {
    const set = new Set<number>();
    draftUnavailable.forEach((r) => {
      if (r.startDate.startsWith('2026-10-') && r.endDate.startsWith('2026-10-')) {
        const s = parseInt(r.startDate.slice(8), 10);
        const e = parseInt(r.endDate.slice(8), 10);
        for (let d = s; d <= e; d++) set.add(d);
      }
    });
    return set;
  }, [draftUnavailable]);

  const effectiveStart = Math.min(rangeStartDay, rangeEndDay ?? rangeStartDay);
  const effectiveEnd = Math.max(rangeStartDay, rangeEndDay ?? rangeStartDay);
  const selectedDayCount = effectiveEnd - effectiveStart + 1;

  const conflictingCalls = useMemo(() => {
    return upcomingCalls.filter((c) => {
      if (c.status !== 'upcoming' || !c.dateIso.startsWith('2026-10-')) return false;
      const dayNum = parseInt(c.dateIso.slice(8), 10);
      return dayNum >= effectiveStart && dayNum <= effectiveEnd;
    });
  }, [upcomingCalls, effectiveStart, effectiveEnd]);

  const handleCalendarDayClick = (day: number) => {
    if (blockedOctDays.has(day)) return;
    if (rangeEndDay !== null || day < rangeStartDay) {
      setRangeStartDay(day);
      setRangeEndDay(null);
    } else {
      setRangeEndDay(day);
    }
  };

  const handleAddUnavailableConfirm = () => {
    const startStr = `2026-10-${String(effectiveStart).padStart(2, '0')}`;
    const endStr = `2026-10-${String(effectiveEnd).padStart(2, '0')}`;
    const label =
      effectiveStart === effectiveEnd
        ? String(effectiveStart)
        : `${effectiveStart}–${effectiveEnd}`;
    const cleanNote = sanitizeText(unavailNote, 60).trim() || 'Unavailable';

    setDraftUnavailable((prev) => [
      ...prev,
      {
        id: `unavail-${Date.now()}`,
        monthLabel: 'OCT',
        dateRangeLabel: label,
        startDate: startStr,
        endDate: endStr,
        note: cleanNote,
      },
    ]);
    setShowUnavailModal(false);
  };

  const formatWeekdayShort = (dayNum: number) => {
    const dt = new Date(2026, 9, dayNum);
    return dt.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const bookingSlug = username || 'aisha';

  return (
    <div className="flex-1 bg-white min-h-screen pb-24 relative">
      <div className="max-w-[1120px] mx-auto px-6 sm:px-10 pt-7">
        {/* Back link */}
        <button
          type="button"
          onClick={handleBackClick}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#737373] hover:text-[#141414] mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Bookings
        </button>

        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[#141414]">
              Availability &amp; pricing
            </h1>
            <p className="text-[13.5px] text-[#737373] mt-1">
              Set when people can book you, and what your calls cost.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Timezone Selector */}
            <div className="relative">
              <Globe className="w-3.5 h-3.5 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Timezone"
                value={draftTimezone}
                onChange={(e) => setDraftTimezone(e.target.value)}
                className="h-[38px] pl-8 pr-8 rounded-[10px] border border-[#E2E2E2] bg-white text-[12.5px] font-medium text-[#262626] appearance-none outline-none hover:border-[#BDBDBD] cursor-pointer"
              >
                {TIMEZONE_OPTIONS.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#737373] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Save Button (Pages 40, 41, 71) */}
            <button
              type="button"
              disabled={!isDirty || isSaving}
              onClick={() => handleSave()}
              className={`h-[38px] px-4 rounded-[10px] text-[12.5px] font-medium transition-colors ${
                isSaving
                  ? 'bg-[#141414] text-white cursor-wait'
                  : isDirty
                    ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                    : 'bg-[#E5E5E5] text-[#9A9A9A] cursor-not-allowed'
              }`}
            >
              {isSaving ? 'Saving…' : 'Save availability'}
            </button>
          </div>
        </div>

        {/* Sub Tabs: Availability / Pricing (Pages 74, 77, 86) */}
        <div className="mt-5 inline-flex items-center bg-[#F4F4F5] p-1 rounded-[10px] gap-1">
          <button
            type="button"
            onClick={() => handleTabSwitch('availability')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[12.5px] font-medium transition-colors cursor-pointer ${
              activeSubTab === 'availability'
                ? 'bg-[#141414] text-white shadow-xs'
                : 'text-[#525252] hover:text-[#141414]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Availability
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('pricing')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[12.5px] font-medium transition-colors cursor-pointer ${
              activeSubTab === 'pricing'
                ? 'bg-[#141414] text-white shadow-xs'
                : 'text-[#525252] hover:text-[#141414]'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Pricing
          </button>
        </div>

        {/* AVAILABILITY TAB */}
        {activeSubTab === 'availability' ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5 items-start">
            {/* LEFT: WEEKLY HOURS CARD */}
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-6">
              <h2 className="text-[15.5px] font-semibold text-[#141414]">Weekly hours</h2>
              <p className="text-[12.5px] text-[#737373] mt-1 leading-[1.45] mb-5">
                Set when you&apos;re free. Fans and brands book from these hours — you approve
                every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.
              </p>

              <div className="divide-y divide-[#F2F2F2]">
                {draftHours.map((dayObj) => {
                  const isAddingHere = addingForDay === dayObj.day;
                  const isCopyOpen = copySourceDay === dayObj.day;
                  const sourceSig = slotsSignature(dayObj);
                  const sameHourDays = draftHours.filter(
                    (other) => other.day !== dayObj.day && slotsSignature(other) === sourceSig
                  );

                  return (
                    <div key={dayObj.day} className="py-3.5 relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 flex-1 min-w-0">
                          {/* Checkbox */}
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={dayObj.enabled}
                            aria-label={`Toggle ${dayObj.day}`}
                            onClick={() => toggleDayEnabled(dayObj.day)}
                            className={`mt-1.5 w-[18px] h-[18px] rounded-[5px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              dayObj.enabled
                                ? 'bg-[#141414] text-white border border-[#141414]'
                                : 'bg-white border border-[#D4D4D4] hover:border-[#A3A3A3]'
                            }`}
                          >
                            {dayObj.enabled && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>

                          {/* Day Name */}
                          <span className="mt-1 w-[86px] shrink-0 text-[13.5px] font-medium text-[#141414]">
                            {dayObj.day}
                          </span>

                          {/* Slots & Inline Editor */}
                          <div className="flex-1 flex flex-col gap-2">
                            <div className="flex items-center flex-wrap gap-2">
                              {dayObj.enabled && dayObj.slots.length > 0 ? (
                                <>
                                  {dayObj.slots.map((slot) => (
                                    <span
                                      key={slot.id}
                                      className="group inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full border border-[#E2E2E2] bg-white text-[12.5px] font-medium text-[#262626]"
                                    >
                                      {formatSlotRange(slot)}
                                      <button
                                        type="button"
                                        aria-label={`Remove ${dayObj.day} slot ${slot.start} to ${slot.end}`}
                                        onClick={() => removeSlot(dayObj.day, slot.id)}
                                        className="text-[#A3A3A3] hover:text-[#141414] ml-0.5 cursor-pointer"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </span>
                                  ))}
                                  {!isAddingHere && (
                                    <button
                                      type="button"
                                      aria-label={`Add hours for ${dayObj.day}`}
                                      onClick={() => openAddSlot(dayObj.day)}
                                      className="w-[30px] h-[30px] rounded-full border border-[#E2E2E2] hover:border-[#141414] flex items-center justify-center text-[#525252] hover:text-[#141414] cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              ) : (
                                <span className="mt-1 text-[13px] text-[#A3A3A3]">Unavailable</span>
                              )}
                            </div>

                            {/* Inline Slot Adder (Page 70) */}
                            {isAddingHere && (
                              <div className="relative">
                                <div className="flex items-center flex-wrap gap-2">
                                  {/* Start time button */}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenTimeMenu((m) => (m === 'start' ? null : 'start'))
                                    }
                                    className={`h-[34px] px-3 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                                      openTimeMenu === 'start'
                                        ? 'border-[1.5px] border-[#141414] bg-white'
                                        : 'border-[#D4D4D4] bg-white hover:border-[#141414]'
                                    }`}
                                  >
                                    {newSlotStart}
                                    <ChevronDown className="w-3.5 h-3.5 text-[#737373]" />
                                  </button>

                                  <span className="text-[#8E8E8E]">–</span>

                                  {/* End time button */}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenTimeMenu((m) => (m === 'end' ? null : 'end'))
                                    }
                                    className={`h-[34px] px-3 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                                      openTimeMenu === 'end'
                                        ? 'border-[1.5px] border-[#141414] bg-white'
                                        : 'border-[#D4D4D4] bg-white hover:border-[#141414]'
                                    }`}
                                  >
                                    {newSlotEnd}
                                    <ChevronDown className="w-3.5 h-3.5 text-[#737373]" />
                                  </button>

                                  <button
                                    type="button"
                                    aria-label="Confirm new slot"
                                    onClick={() => confirmAddSlot(dayObj.day)}
                                    className="w-[30px] h-[30px] rounded-full bg-[#141414] hover:bg-[#262626] text-white flex items-center justify-center cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Cancel new slot"
                                    onClick={() => {
                                      setAddingForDay(null);
                                      setOpenTimeMenu(null);
                                      setSlotError(null);
                                    }}
                                    className="w-[30px] h-[30px] rounded-full border border-[#E2E2E2] hover:bg-[#F5F5F5] text-[#525252] flex items-center justify-center cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {slotError && (
                                  <p className="mt-1.5 text-[11.5px] text-[#DC2626]">{slotError}</p>
                                )}

                                {/* Time Dropdown Menu (Page 70) */}
                                {openTimeMenu && (
                                  <div className="absolute left-0 top-[40px] z-30 w-[180px] bg-white rounded-[12px] border border-[#E5E5E5] shadow-[0_14px_40px_rgba(0,0,0,0.12)] overflow-hidden">
                                    <div className="max-h-[210px] overflow-y-auto py-1">
                                      {TIME_SLOT_OPTIONS.map((t) => {
                                        const inUse = isTimeInUseForDay(dayObj.day, t);
                                        const currentVal =
                                          openTimeMenu === 'start' ? newSlotStart : newSlotEnd;
                                        const selected = currentVal === t;
                                        return (
                                          <button
                                            key={t}
                                            type="button"
                                            disabled={inUse}
                                            onClick={() => {
                                              if (openTimeMenu === 'start') {
                                                setNewSlotStart(t);
                                              } else {
                                                setNewSlotEnd(t);
                                              }
                                              setOpenTimeMenu(null);
                                              setSlotError(null);
                                            }}
                                            className={`w-full px-3.5 py-2 text-left text-[12.5px] flex items-center justify-between ${
                                              inUse
                                                ? 'text-[#B5B5B5] cursor-not-allowed'
                                                : selected
                                                  ? 'bg-[#F3F3F3] font-semibold text-[#141414] cursor-pointer'
                                                  : 'text-[#262626] hover:bg-[#F7F7F7] cursor-pointer'
                                            }`}
                                          >
                                            <span>{t}</span>
                                            {inUse && (
                                              <span className="text-[10.5px] text-[#B5B5B5]">
                                                In use
                                              </span>
                                            )}
                                            {!inUse && selected && (
                                              <Check className="w-3.5 h-3.5 text-[#141414]" />
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <div className="border-t border-[#EFEFEF] px-3 py-2 bg-[#FAFAFA] text-[10.5px] text-[#8E8E8E] leading-[1.35]">
                                      Times already in your hours are greyed out.
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Copy action */}
                        <button
                          type="button"
                          onClick={() =>
                            isCopyOpen ? setCopySourceDay(null) : openCopyPopover(dayObj.day)
                          }
                          className={`mt-1 text-[12px] shrink-0 cursor-pointer ${
                            isCopyOpen
                              ? 'font-bold text-[#141414]'
                              : 'font-medium text-[#8E8E8E] hover:text-[#141414]'
                          }`}
                        >
                          Copy
                        </button>
                      </div>

                      {/* COPY HOURS POPOVER (Pages 71 & 72) */}
                      {isCopyOpen && (
                        <div className="absolute right-0 top-[44px] z-30 w-[290px] bg-white rounded-[14px] border border-[#E5E5E5] shadow-[0_18px_45px_rgba(0,0,0,0.14)] p-4">
                          <p className="text-[13.5px] font-semibold text-[#141414]">
                            Copy {dayObj.day}&apos;s hours to
                          </p>
                          <p className="text-[11.5px] text-[#737373] mt-0.5">
                            {dayObj.enabled && dayObj.slots.length > 0
                              ? dayObj.slots.map(formatSlotRange).join(', ')
                              : 'Unavailable'}
                          </p>

                          {sameHourDays.length >= 4 && (
                            <div className="mt-3 rounded-[8px] bg-[#F5F5F5] px-3 py-2 text-[11px] text-[#737373] leading-[1.4]">
                              {sameHourDays.map((d) => d.day.slice(0, 3)).join(', ')} already have
                              these hours — nothing to copy there.
                            </div>
                          )}

                          <div className="mt-3 space-y-2">
                            {draftHours
                              .filter((d) => d.day !== dayObj.day)
                              .map((target) => {
                                const isSame = slotsSignature(target) === sourceSig;
                                const checked = isSame || copyTargets.has(target.day);
                                return (
                                  <div
                                    key={target.day}
                                    className="flex items-center justify-between text-[12.5px]"
                                  >
                                    <label
                                      className={`flex items-center gap-2.5 ${
                                        isSame
                                          ? 'text-[#B0B0B0] cursor-not-allowed'
                                          : 'text-[#262626] cursor-pointer'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        disabled={isSame}
                                        onClick={() => {
                                          setCopyTargets((prev) => {
                                            const next = new Set(prev);
                                            if (next.has(target.day)) next.delete(target.day);
                                            else next.add(target.day);
                                            return next;
                                          });
                                        }}
                                        className={`w-4 h-4 rounded-[4px] flex items-center justify-center transition-colors ${
                                          isSame
                                            ? 'bg-[#D4D4D4] text-white cursor-not-allowed'
                                            : checked
                                              ? 'bg-[#141414] text-white cursor-pointer'
                                              : 'bg-white border border-[#D4D4D4] cursor-pointer'
                                        }`}
                                      >
                                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                      </button>
                                      <span>{target.day}</span>
                                    </label>
                                    {isSame ? (
                                      <span className="text-[11px] text-[#A3A3A3]">Same hours</span>
                                    ) : !target.enabled ? (
                                      <span className="text-[11px] text-[#A3A3A3]">
                                        Turns it on
                                      </span>
                                    ) : null}
                                  </div>
                                );
                              })}
                          </div>

                          <p className="text-[11px] text-[#8E8E8E] mt-3">
                            Replaces the hours on the days you pick.
                          </p>

                          <div className="mt-3 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setCopySourceDay(null)}
                              className="h-[32px] px-3 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[12px] font-medium text-[#141414] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={copyTargets.size === 0}
                              onClick={applyCopyHours}
                              className={`h-[32px] px-3.5 rounded-[8px] text-[12px] font-medium ${
                                copyTargets.size > 0
                                  ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                                  : 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
                              }`}
                            >
                              {copyTargets.size === 1
                                ? `Copy to ${Array.from(copyTargets)[0]}`
                                : `Copy to ${copyTargets.size} days`}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Shield Footer Note */}
              <div className="mt-5 rounded-[12px] bg-[#F7F7F7] px-4 py-3 flex items-start gap-2.5 text-[12px] text-[#6B6B6B] leading-[1.45]">
                <Shield className="w-4 h-4 text-[#737373] shrink-0 mt-0.5" />
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won&apos;t
                  change. Every request needs your approval, and unanswered requests expire after
                  48h or 2h before the call.
                </span>
              </div>
            </div>

            {/* RIGHT COLUMN CARDS */}
            <div className="space-y-4">
              {/* Unavailable Days Card */}
              <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
                <h2 className="text-[15px] font-semibold text-[#141414]">Unavailable days</h2>
                <p className="text-[12px] text-[#737373] mt-1 leading-[1.45]">
                  No one can book you on these days. If your AI agent is on, it still takes brand
                  calls.
                </p>

                <div className="mt-4 space-y-2.5">
                  {draftUnavailable.map((range) => (
                    <div
                      key={range.id}
                      className="rounded-[12px] bg-[#F7F7F7] px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-center leading-tight min-w-[42px]">
                          <span className="block text-[9.5px] font-semibold uppercase text-[#8E8E8E]">
                            {range.monthLabel}
                          </span>
                          <span className="block text-[13.5px] font-bold text-[#141414]">
                            {range.dateRangeLabel}
                          </span>
                        </div>
                        <div className="h-6 w-[1px] bg-[#E5E5E5]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#141414]">{range.note}</p>
                          <p className="text-[11px] text-[#737373]">Unavailable all day</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${range.note}`}
                        onClick={() =>
                          setDraftUnavailable((prev) => prev.filter((r) => r.id !== range.id))
                        }
                        className="text-[#8E8E8E] hover:text-[#141414] p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRangeStartDay(20);
                    setRangeEndDay(22);
                    setUnavailNote('Goa shoot');
                    setShowUnavailModal(true);
                  }}
                  className="mt-3 w-full h-[38px] rounded-[10px] border border-[#E2E2E2] hover:border-[#141414] bg-white text-[12.5px] font-semibold text-[#141414] transition-colors cursor-pointer"
                >
                  Add unavailable days
                </button>
              </div>

              {/* Booking Rules Card */}
              <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
                <h2 className="text-[15px] font-semibold text-[#141414]">Booking rules</h2>
                <p className="text-[12px] text-[#737373] mt-0.5 mb-4">
                  Recommended settings — most creators keep these.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="rule-break" className="text-[12.5px] text-[#262626]">
                      Break between calls
                    </label>
                    <div className="relative">
                      <select
                        id="rule-break"
                        value={draftRules.breakBetweenCalls}
                        onChange={(e) =>
                          setDraftRules({ ...draftRules, breakBetweenCalls: e.target.value })
                        }
                        className="h-[32px] pl-3 pr-7 rounded-[8px] border border-[#E2E2E2] bg-[#FAFAFA] text-[12px] font-medium text-[#141414] appearance-none cursor-pointer outline-none"
                      >
                        {['0 min', '5 min', '10 min', '15 min', '30 min'].map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3 h-3 text-[#737373] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="rule-notice" className="text-[12.5px] text-[#262626]">
                      Notice before a booking
                    </label>
                    <div className="relative">
                      <select
                        id="rule-notice"
                        value={draftRules.noticeBeforeBooking}
                        onChange={(e) =>
                          setDraftRules({ ...draftRules, noticeBeforeBooking: e.target.value })
                        }
                        className="h-[32px] pl-3 pr-7 rounded-[8px] border border-[#E2E2E2] bg-[#FAFAFA] text-[12px] font-medium text-[#141414] appearance-none cursor-pointer outline-none"
                      >
                        {['2 hours', '12 hours', '24 hours', '48 hours'].map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3 h-3 text-[#737373] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="rule-window" className="text-[12.5px] text-[#262626]">
                      Book up to
                    </label>
                    <div className="relative">
                      <select
                        id="rule-window"
                        value={draftRules.bookUpTo}
                        onChange={(e) =>
                          setDraftRules({ ...draftRules, bookUpTo: e.target.value })
                        }
                        className="h-[32px] pl-3 pr-7 rounded-[8px] border border-[#E2E2E2] bg-[#FAFAFA] text-[12px] font-medium text-[#141414] appearance-none cursor-pointer outline-none"
                      >
                        {['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'].map(
                          (opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          )
                        )}
                      </select>
                      <ChevronDown className="w-3 h-3 text-[#737373] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDraftRules(DEFAULT_BOOKING_RULES)}
                  className="mt-4 text-[11.5px] font-medium text-[#262626] hover:underline cursor-pointer"
                >
                  Reset to recommended
                </button>
              </div>

              {/* Barter Collaborations Card (Page 40) */}
              <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
                <h2 className="text-[15px] font-semibold text-[#141414]">
                  Barter collaborations
                </h2>
                <p className="text-[12px] text-[#737373] mt-1 leading-[1.45]">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based
                  on your Instagram follower count.
                </p>
                <p className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#141414]">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] shrink-0" />
                  <span>Available to you — under 10,000 Instagram followers</span>
                </p>
                <p className="mt-2.5 text-[11.5px] text-[#737373] leading-[1.45]">
                  AI never takes a barter call, even if your AI agent is on. You&apos;ll handle
                  those yourself.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* PRICING TAB */
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Video Call Pricing */}
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[15px] font-semibold text-[#141414]">1:1 Video Call</h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraftPricing({ ...draftPricing, videoEnabled: !draftPricing.videoEnabled })
                  }
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                    draftPricing.videoEnabled
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#F3F3F3] text-[#737373]'
                  }`}
                >
                  {draftPricing.videoEnabled ? 'Enabled' : 'Paused'}
                </button>
              </div>
              <label className="block text-[12px] text-[#737373] mb-1">Price (INR)</label>
              <input
                type="number"
                min={0}
                value={draftPricing.videoPrice}
                onChange={(e) =>
                  setDraftPricing({
                    ...draftPricing,
                    videoPrice: clampPrice(Number(e.target.value), 0, 100000),
                  })
                }
                className="w-full h-[40px] px-3 rounded-[10px] border border-[#E2E2E2] text-[14px] font-semibold text-[#141414] outline-none focus:border-[#141414]"
              />
              <label className="block text-[12px] text-[#737373] mt-3 mb-1">Duration</label>
              <select
                value={draftPricing.videoDuration}
                onChange={(e) =>
                  setDraftPricing({ ...draftPricing, videoDuration: Number(e.target.value) })
                }
                className="w-full h-[38px] px-3 rounded-[10px] border border-[#E2E2E2] text-[13px] text-[#141414] bg-white outline-none"
              >
                {[15, 30, 45, 60].map((d) => (
                  <option key={d} value={d}>
                    {d} min
                  </option>
                ))}
              </select>
            </div>

            {/* Voice Call Pricing */}
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[15px] font-semibold text-[#141414]">1:1 Voice Call</h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraftPricing({ ...draftPricing, voiceEnabled: !draftPricing.voiceEnabled })
                  }
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                    draftPricing.voiceEnabled
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#F3F3F3] text-[#737373]'
                  }`}
                >
                  {draftPricing.voiceEnabled ? 'Enabled' : 'Paused'}
                </button>
              </div>
              <label className="block text-[12px] text-[#737373] mb-1">Price (INR)</label>
              <input
                type="number"
                min={0}
                value={draftPricing.voicePrice}
                onChange={(e) =>
                  setDraftPricing({
                    ...draftPricing,
                    voicePrice: clampPrice(Number(e.target.value), 0, 100000),
                  })
                }
                className="w-full h-[40px] px-3 rounded-[10px] border border-[#E2E2E2] text-[14px] font-semibold text-[#141414] outline-none focus:border-[#141414]"
              />
              <label className="block text-[12px] text-[#737373] mt-3 mb-1">Duration</label>
              <select
                value={draftPricing.voiceDuration}
                onChange={(e) =>
                  setDraftPricing({ ...draftPricing, voiceDuration: Number(e.target.value) })
                }
                className="w-full h-[38px] px-3 rounded-[10px] border border-[#E2E2E2] text-[13px] text-[#141414] bg-white outline-none"
              >
                {[10, 15, 30].map((d) => (
                  <option key={d} value={d}>
                    {d} min
                  </option>
                ))}
              </select>
            </div>

            {/* Brand Collab Calls */}
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[15px] font-semibold text-[#141414]">Brand Collab Calls</h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraftPricing({
                      ...draftPricing,
                      brandCallEnabled: !draftPricing.brandCallEnabled,
                    })
                  }
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                    draftPricing.brandCallEnabled
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#F3F3F3] text-[#737373]'
                  }`}
                >
                  {draftPricing.brandCallEnabled ? 'Enabled' : 'Paused'}
                </button>
              </div>
              <label className="block text-[12px] text-[#737373] mb-1">
                Minimum brand budget (INR)
              </label>
              <input
                type="number"
                min={0}
                value={draftPricing.brandMinBudget}
                onChange={(e) =>
                  setDraftPricing({
                    ...draftPricing,
                    brandMinBudget: clampPrice(Number(e.target.value), 0, 500000),
                  })
                }
                className="w-full h-[40px] px-3 rounded-[10px] border border-[#E2E2E2] text-[14px] font-semibold text-[#141414] outline-none focus:border-[#141414]"
              />
              <label className="mt-4 flex items-center gap-2 text-[12.5px] text-[#262626] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftPricing.aiAgentForBrands}
                  onChange={(e) =>
                    setDraftPricing({ ...draftPricing, aiAgentForBrands: e.target.checked })
                  }
                  className="accent-[#141414]"
                />
                Let AI screen brand collab calls first
              </label>
            </div>
          </div>
        )}
      </div>

      {/* FLOATING BOOKING PAGE PILL (Pages 40, 41, 70, 71, 72, 74, 77, 86) */}
      <div className="fixed bottom-5 right-6 z-20 bg-white rounded-full border border-[#E5E5E5] shadow-[0_8px_28px_rgba(0,0,0,0.08)] pl-3.5 pr-1.5 py-1.5 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#737373]" />
          <div className="leading-tight">
            <span className="block text-[10px] text-[#8E8E8E]">Your booking page</span>
            <span className="block text-[12px] font-semibold text-[#141414]">
              creator.link/{bookingSlug}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCopyBookingLink}
          className="h-[32px] px-3 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[12px] font-medium text-[#141414] cursor-pointer"
        >
          Copy
        </button>
        <button
          type="button"
          onClick={onOpenBookingPreview}
          className="h-[32px] px-3.5 rounded-full bg-[#141414] hover:bg-[#262626] text-[12px] font-medium text-white inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowUpRight className="w-3.5 h-3.5" />
          Open
        </button>
      </div>

      {/* SAVED GREEN TOAST (Page 42) */}
      {showSavedToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1B8A5A] text-white px-5 py-2.5 rounded-[12px] shadow-lg flex items-center gap-2.5 text-[13px] font-medium"
        >
          <Check className="w-4 h-4" />
          <span>Availability saved · Your booked calls stay as they are</span>
        </div>
      )}

      {/* ADD UNAVAILABLE DAYS MODAL (Page 86) */}
      {showUnavailModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add unavailable days"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUnavailModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[460px] bg-white rounded-[18px] border border-[#EAEAEA] shadow-[0_24px_60px_rgba(0,0,0,0.18)] p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-[#141414]">Add unavailable days</h2>
                <p className="text-[12px] text-[#737373] mt-0.5">
                  Pick the days you&apos;re not available. No one can book you on these days.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowUnavailModal(false)}
                className="text-[#737373] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Calendar Card */}
            <div className="mt-4 rounded-[12px] border border-[#EAEAEA] p-4">
              <div className="flex items-center justify-between mb-3">
                <ChevronLeft className="w-4 h-4 text-[#8E8E8E]" />
                <span className="text-[13px] font-semibold text-[#141414]">October 2026</span>
                <ChevronRight className="w-4 h-4 text-[#8E8E8E]" />
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#8E8E8E] mb-2">
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((wd) => (
                  <span key={wd}>{wd}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center text-[12.5px]">
                {/* Oct 1, 2026 is Thursday -> 3 empty slots */}
                <span />
                <span />
                <span />
                {octoberDays.map((day) => {
                  const isBlocked = blockedOctDays.has(day);
                  const isEndpoint = day === effectiveStart || day === effectiveEnd;
                  const isBetween = day > effectiveStart && day < effectiveEnd;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={isBlocked}
                      onClick={() => handleCalendarDayClick(day)}
                      className={`h-[32px] text-[12.5px] font-medium transition-colors ${
                        isBlocked
                          ? 'text-[#C4C4C4] cursor-not-allowed'
                          : isEndpoint
                            ? 'bg-[#141414] text-white rounded-[8px] cursor-pointer'
                            : isBetween
                              ? 'bg-[#E5E5E5] text-[#141414] cursor-pointer'
                              : 'text-[#262626] hover:bg-[#F3F3F3] rounded-[8px] cursor-pointer'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[#8E8E8E] mt-3">
                Oct 15–18 is already unavailable (Travelling)
              </p>
            </div>

            {/* Selected Range Summary */}
            <div className="mt-3 rounded-[10px] bg-[#F5F5F5] px-3.5 py-2.5 flex items-center gap-2 text-[12px] font-medium text-[#141414]">
              <Calendar className="w-3.5 h-3.5 text-[#525252]" />
              <span>
                {formatWeekdayShort(effectiveStart)}, Oct {effectiveStart}
                {effectiveEnd !== effectiveStart
                  ? ` – ${formatWeekdayShort(effectiveEnd)}, Oct ${effectiveEnd}`
                  : ''}{' '}
                · {selectedDayCount} {selectedDayCount === 1 ? 'day' : 'days'} unavailable
              </span>
            </div>

            {/* Note input */}
            <div className="mt-3.5">
              <label
                htmlFor="unavail-note"
                className="block text-[12px] font-medium text-[#141414] mb-1.5"
              >
                Note for yourself <span className="text-[#8E8E8E] font-normal">(optional)</span>
              </label>
              <input
                id="unavail-note"
                type="text"
                value={unavailNote}
                onChange={(e) => setUnavailNote(sanitizeText(e.target.value, 60))}
                placeholder="e.g. Travelling, Goa shoot"
                className="w-full h-[38px] px-3 rounded-[10px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] text-[#141414] outline-none"
              />
            </div>

            {/* Booked Call Conflict Warning (Page 86) */}
            {conflictingCalls.length > 0 && (
              <div className="mt-3.5 rounded-[12px] bg-[#FFF7ED] border border-[#FED7AA] p-3.5">
                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B45309]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {conflictingCalls.length} booked{' '}
                    {conflictingCalls.length === 1 ? 'call falls' : 'calls fall'} on these days
                  </span>
                </p>
                <div className="mt-2 space-y-1 text-[11.5px] text-[#262626]">
                  {conflictingCalls.map((c) => (
                    <p key={c.id}>
                      <span className="font-semibold">{c.name}</span>{' '}
                      <span className="text-[#737373]">
                        {c.startsInLabel} · {c.startTimeShort} · {c.callMode}
                      </span>
                    </p>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-[#B45309] leading-[1.4]">
                  These calls stay booked. If you can&apos;t make one, cancel it from Upcoming —
                  they&apos;ll get your booking link to pick another time.
                </p>
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                className="h-[38px] px-4 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[13px] font-medium text-[#141414] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddUnavailableConfirm}
                className="h-[38px] px-4 rounded-[8px] bg-[#141414] hover:bg-[#262626] text-white text-[13px] font-medium cursor-pointer"
              >
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UNSAVED CHANGES GUARD MODALS (Pages 74 & 77) */}
      {unsavedPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Save changes to availability"
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[380px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-2xl p-6 text-center">
            <h2 className="text-[16px] font-bold text-[#141414]">Save changes to availability?</h2>
            <p className="text-[12.5px] text-[#737373] mt-1.5 leading-[1.45]">
              {unsavedPrompt === 'switch-tab'
                ? "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."
                : "You changed your weekly hours. If you leave now, these changes won't be saved."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDraftHours(savedHours);
                  setDraftUnavailable(savedUnavailable);
                  setDraftRules(savedRules);
                  setDraftPricing(savedPricing);
                  setDraftTimezone(savedTimezone);
                  const mode = unsavedPrompt;
                  setUnsavedPrompt(null);
                  if (mode === 'switch-tab') setActiveSubTab('pricing');
                  else onBackToBookings();
                }}
                className="h-[40px] rounded-[10px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[13px] font-medium text-[#141414] cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => {
                  const mode = unsavedPrompt;
                  setUnsavedPrompt(null);
                  handleSave(() => {
                    if (mode === 'switch-tab') setActiveSubTab('pricing');
                    else onBackToBookings();
                  });
                }}
                className="h-[40px] rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[13px] font-medium cursor-pointer"
              >
                {unsavedPrompt === 'switch-tab' ? 'Save availability' : 'Save and leave'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setUnsavedPrompt(null)}
              className="mt-3.5 text-[12.5px] font-medium text-[#141414] hover:underline cursor-pointer"
            >
              {unsavedPrompt === 'switch-tab' ? 'Stay on Availability' : 'Keep editing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
