import React from 'react';
import {
  ChevronDown,
  CreditCard,
  Image as ImageIcon,
  Link2,
  Pin,
  Send,
} from 'lucide-react';
import { ThemeColor, ThemeFont, UserProfile } from '../types';

interface WebsiteBuilderStepProps {
  profile: UserProfile;
  onUpdateTheme: (color: ThemeColor, font: ThemeFont) => void;
  onFinish: () => void;
}

const COLOR_OPTIONS: Array<{
  id: ThemeColor;
  label: string;
  swatch: string;
  accentGradient: string;
}> = [
  {
    id: 'purple',
    label: 'Purple',
    swatch: '#5227FF',
    accentGradient: 'from-[#6A38FF] via-[#45249F] to-[#1A162D]',
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    swatch: '#141414',
    accentGradient: 'from-[#333333] via-[#1F1F1F] to-[#0D0D0D]',
  },
  {
    id: 'orange',
    label: 'Orange',
    swatch: '#EA580C',
    accentGradient: 'from-[#F97316] via-[#B4400B] to-[#261208]',
  },
  {
    id: 'red',
    label: 'Red',
    swatch: '#DC2626',
    accentGradient: 'from-[#EF4444] via-[#991B1B] to-[#240B0B]',
  },
];

const FONT_OPTIONS: Array<{
  id: ThemeFont;
  className: string;
}> = [
  { id: 'Geist', className: 'font-geist' },
  { id: 'Figtree', className: 'font-figtree' },
  { id: 'DM Sans', className: 'font-dmsans' },
  { id: 'Urbanist', className: 'font-urbanist' },
];

export const WebsiteBuilderStep: React.FC<WebsiteBuilderStepProps> = ({
  profile,
  onUpdateTheme,
  onFinish,
}) => {
  const activeColor =
    COLOR_OPTIONS.find((c) => c.id === profile.themeColor) ?? COLOR_OPTIONS[0];
  const activeFontClass =
    FONT_OPTIONS.find((f) => f.id === profile.themeFont)?.className ?? 'font-geist';

  const displayName =
    profile.firstName && profile.lastName
      ? `${profile.firstName} ${profile.lastName}`
      : 'Maya Chen';

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-10 px-4 sm:px-8 flex flex-col items-center">
      <div className="w-full max-w-[1160px]">
        <div className="text-center mb-7">
          <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[#141414]">
            Here&apos;s your website
          </h1>
          <p className="text-[14px] text-[#737373] mt-1">
            Preview and customize the look — you can always change this later.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-6 items-start">
          {/* LEFT: BROWSER PREVIEW */}
          <div className="bg-white rounded-[16px] border border-[#E5E5E5] shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
            {/* Browser Chrome */}
            <div className="h-[42px] bg-[#EFEFEF] px-4 flex items-center gap-3 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D0D0D0]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D0D0D0]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D0D0D0]" />
              </div>
              <div className="bg-white border border-[#E2E2E2] rounded-full px-3 py-0.5 text-[11px] text-[#525252]">
                creators.app/{profile.username || 'aanya'}
              </div>
            </div>

            {/* Storefront Preview Body */}
            <div className={`p-5 bg-white ${activeFontClass}`}>
              {/* Mini topbar */}
              <div className="flex items-center justify-between pb-4 border-b border-[#F2F2F2] text-[11px]">
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-[#141414]">Home</span>
                  <span className="text-[#737373]">Exclusive</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-[#141414]">Log In</span>
                  <Send className="w-3 h-3 text-[#737373]" />
                </div>
              </div>

              {/* 3-Column Preview Content */}
              <div className="mt-4 grid grid-cols-12 gap-4">
                {/* Profile Card */}
                <div className="col-span-12 sm:col-span-3 space-y-3">
                  <div className="rounded-[12px] border border-[#EFEFEF] overflow-hidden bg-white p-2.5">
                    <div className="h-[110px] rounded-[8px] bg-gradient-to-br from-[#2E3440] via-[#6B7280] to-[#D1D5DB] relative flex items-end justify-center">
                      <div className="w-12 h-12 rounded-full border-2 border-white bg-[#E5E5E5] translate-y-5 overflow-hidden flex items-center justify-center text-[11px] font-semibold text-[#404040]">
                        {profile.avatarUrl ? (
                          <img
                            src={profile.avatarUrl}
                            alt={displayName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (profile.firstName?.[0] || 'A') + (profile.lastName?.[0] || 'K')
                        )}
                      </div>
                    </div>
                    <div className="pt-7 text-center">
                      <p className="text-[12px] font-semibold text-[#141414]">{displayName}</p>
                      <p className="text-[9.5px] leading-[1.35] text-[#737373] mt-1">
                        Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s
                        helping me build a life that feels good, one mindful step at a time
                      </p>
                      <div className="mt-3 flex items-center justify-between bg-[#F7F7F7] rounded-[6px] px-2 py-1.5 text-[9.5px]">
                        <span className="text-[#A3A3A3]">DM</span>
                        <span className="inline-flex items-center gap-0.5 font-medium text-[#141414]">
                          Connect <ChevronDown className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="rounded-[10px] border border-[#EFEFEF] p-2.5">
                    <p className="text-[9.5px] font-semibold text-[#141414] mb-2">Highlights</p>
                    <div className="flex items-center gap-2 overflow-hidden">
                      {['Yoga', 'Recipes', 'Studio', 'Q&A'].map((h) => (
                        <div key={h} className="flex flex-col items-center gap-1">
                          <span className="w-6 h-6 rounded-full bg-[#E5E5E5]" />
                          <span className="text-[8px] text-[#737373]">{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Feed Column */}
                <div className="col-span-12 sm:col-span-6 space-y-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ backgroundColor: activeColor.swatch }}
                      className="px-2.5 py-1 rounded-full text-[9.5px] font-medium text-white"
                    >
                      All
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[9.5px] text-[#525252]">
                      Members Only
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F5F5] text-[9.5px] text-[#525252]">
                      Public
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-[#737373]">
                    <span>Recent</span>
                    <span className="inline-flex items-center gap-1">
                      <Pin className="w-2.5 h-2.5" /> Pinned · 1h ago
                    </span>
                  </div>

                  {/* Photo Grid */}
                  <div className="grid grid-cols-3 gap-1.5 h-[140px]">
                    <div className="col-span-2 bg-[#D1D1D1] rounded-[6px] flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-[#7A7A7A]" />
                    </div>
                    <div className="grid grid-cols-2 grid-rows-2 gap-1.5">
                      <div className="bg-[#D1D1D1] rounded-[4px]" />
                      <div className="bg-[#D1D1D1] rounded-[4px]" />
                      <div className="bg-[#D1D1D1] rounded-[4px]" />
                      <div className="bg-[#404040] rounded-[4px] flex items-center justify-center text-white text-[10px] font-semibold">
                        +3
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] font-medium text-[#141414]">
                    Sunday market haul + what&apos;s in my studio bag this week
                  </p>

                  <div className="border-t border-[#F2F2F2] pt-2">
                    <p className="text-[8.5px] text-[#8E8E8E]">2h ago</p>
                    <p className="text-[9.5px] leading-[1.45] text-[#262626] mt-0.5">
                      Three things I wish someone told me before my first year of teaching yoga:
                      your body will not look like your students&apos; bodies, rest is a practice
                      not a reward, and the...{' '}
                      <span className="font-semibold">see more</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 h-[115px]">
                    <div className="col-span-2 bg-[#D1D1D1] rounded-[6px] flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-[#7A7A7A]" />
                    </div>
                    <div className="grid grid-rows-2 gap-1.5">
                      <div className="bg-[#D1D1D1] rounded-[4px]" />
                      <div className="bg-[#D1D1D1] rounded-[4px]" />
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="col-span-12 sm:col-span-3 space-y-3">
                  <div
                    className={`rounded-[12px] p-3 text-white bg-gradient-to-br ${activeColor.accentGradient}`}
                  >
                    <span className="inline-block px-1.5 py-0.5 rounded bg-white/20 text-[7.5px] font-semibold uppercase tracking-wider">
                      UPCOMING EVENT
                    </span>
                    <p className="text-[11px] font-semibold leading-[1.3] mt-3">
                      Live Q&amp;A: Building a Slow Morning Routine
                    </p>
                    <p className="text-[8.5px] text-white/75 mt-1">Sat, Apr 12 · 8:00 PM</p>
                    <span className="inline-block mt-2.5 bg-white text-[#141414] text-[9px] font-semibold px-2.5 py-1 rounded-[5px]">
                      Set Reminder
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-2">
                      <span className="font-semibold text-[#141414]">Subscriptions</span>
                      <span className="text-[#737373]">View all &gt;</span>
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-[10px] border border-[#EFEFEF] bg-[#F7F7F7] p-2.5">
                        <p className="text-[9.5px] font-semibold text-[#141414]">Community</p>
                        <p className="text-[12px] font-bold text-[#141414] mt-0.5">
                          ₹199 <span className="text-[8.5px] font-normal text-[#737373]">/mo</span>
                        </p>
                        <p className="text-[8px] text-[#737373] mt-0.5">Community posts &amp; Lives</p>
                        <div className="mt-2 h-5 rounded bg-white border border-[#EAEAEA]" />
                      </div>
                      <div className="rounded-[10px] border border-[#EFEFEF] bg-[#F7F7F7] p-2.5">
                        <p className="text-[9.5px] font-semibold text-[#141414]">Inner Circle</p>
                        <p className="text-[12px] font-bold text-[#141414] mt-0.5">
                          ₹599 <span className="text-[8.5px] font-normal text-[#737373]">/mo</span>
                        </p>
                        <p className="text-[8px] text-[#737373] mt-0.5">Everything + 1:1 access</p>
                        <div className="mt-2 h-5 rounded bg-white border border-[#EAEAEA]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: CUSTOMIZATION CONTROLS */}
          <div className="space-y-4">
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-[18px] font-bold text-[#141414]">Make it yours</h2>
              <p className="text-[12.5px] text-[#737373] mt-0.5 mb-5">
                Pick a look for your site. You can change this anytime.
              </p>

              {/* Color Swatches */}
              <p className="text-[12px] font-medium text-[#525252] mb-3">Color</p>
              <div className="grid grid-cols-4 gap-3 mb-6">
                {COLOR_OPTIONS.map((c) => {
                  const selected = profile.themeColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onUpdateTheme(c.id, profile.themeFont)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                    >
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          selected
                            ? 'ring-2 ring-[#141414] ring-offset-2'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.swatch }}
                      />
                      <span
                        className={`text-[11px] ${
                          selected ? 'font-semibold text-[#141414]' : 'text-[#525252]'
                        }`}
                      >
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Font Picker */}
              <p className="text-[12px] font-medium text-[#525252] mb-2.5">Font</p>
              <div className="space-y-2.5">
                {FONT_OPTIONS.map((f) => {
                  const selected = profile.themeFont === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onUpdateTheme(profile.themeColor, f.id)}
                      className={`w-full h-[42px] px-4 rounded-[10px] flex items-center gap-3 text-left transition-colors cursor-pointer ${f.className} ${
                        selected
                          ? 'bg-white border-[1.5px] border-[#141414] text-[#141414]'
                          : 'bg-[#EDEDED] hover:bg-[#E4E4E4] border border-transparent text-[#262626]'
                      }`}
                    >
                      <span className="text-[14px] font-medium">Aa</span>
                      <span className="text-[13px] font-medium">{f.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Value Props Card */}
            <div className="bg-white rounded-[16px] border border-[#EAEAEA] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3.5">
              <div className="flex items-center gap-3 text-[13px] text-[#525252]">
                <ImageIcon className="w-4 h-4 text-[#525252] shrink-0" />
                <span>Post exclusive content for your subscribers</span>
              </div>
              <div className="flex items-center gap-3 text-[13px] text-[#525252]">
                <CreditCard className="w-4 h-4 text-[#525252] shrink-0" />
                <span>Sell memberships &amp; one-off unlocks</span>
              </div>
              <div className="flex items-center gap-3 text-[13px] text-[#525252]">
                <Link2 className="w-4 h-4 text-[#525252] shrink-0" />
                <span>Replace every other bio link with this one</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTAs */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onFinish}
            className="h-[46px] px-6 rounded-[8px] bg-[#5227FF] hover:bg-[#4118E5] text-white text-[13.5px] font-medium transition-colors cursor-pointer"
          >
            Complete Building the Website
          </button>
          <button
            type="button"
            onClick={onFinish}
            className="h-[46px] px-6 rounded-[8px] bg-[#F5F5F5] hover:bg-[#EAEAEA] border border-[#E5E5E5] text-[#262626] text-[13.5px] font-medium transition-colors cursor-pointer"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
