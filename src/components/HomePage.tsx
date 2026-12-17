import React from 'react';
import { SidebarTab } from '../types';

interface HomePageProps {
  firstName: string;
  activeTab: SidebarTab;
  onGoToBookings: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  firstName,
  activeTab,
  onGoToBookings,
}) => {
  const displayFirst = firstName || 'Aanya';

  if (activeTab === 'home') {
    return (
      <div className="flex-1 bg-white min-h-screen px-6 sm:px-10 pt-8 pb-16">
        <div className="max-w-[1100px] mx-auto">
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#141414]">
            Good afternoon, {displayFirst}
          </h1>
          <p className="text-[13.5px] text-[#737373] mt-1">
            Here&apos;s what&apos;s happening with your page today.
          </p>

          {/* Top 4 Wireframe Summary Cards (Pages 78 & 79) */}
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-[14px] border border-[#EAEAEA] bg-white p-5 space-y-3"
              >
                <div className="h-2.5 w-20 rounded-full bg-[#DFDFDF]" />
                <div className="h-6 w-12 rounded-[6px] bg-[#E5E5EA]" />
              </div>
            ))}
          </div>

          {/* 2 Large Wireframe Panels (Pages 78 & 79) */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[1, 2].map((panel) => (
              <div
                key={panel}
                className="rounded-[16px] border border-[#EAEAEA] bg-white p-6 min-h-[340px]"
              >
                <div className="h-3 w-48 rounded-full bg-[#DFDFDF]" />
                <div className="mt-6 space-y-3.5">
                  <div className="h-2.5 w-full rounded-full bg-[#E5E5EA]" />
                  <div className="h-2.5 w-3/5 rounded-full bg-[#E5E5EA]" />
                  <div className="h-2.5 w-4/5 rounded-full bg-[#E5E5EA]" />
                  <div className="h-2.5 w-2/5 rounded-full bg-[#E5E5EA]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const labelMap: Record<Exclude<SidebarTab, 'home' | 'bookings'>, string> = {
    messages: 'Messages',
    analytics: 'Analytics',
    brands: 'Brands & Work',
    'dm-automation': 'DM Automation',
    scheduling: 'Scheduling Posts',
    wallet: 'Wallet & Earnings',
    learn: 'Learn & Earn',
  };

  const title = labelMap[activeTab as Exclude<SidebarTab, 'home' | 'bookings'>] || 'Workspace';

  return (
    <div className="flex-1 bg-white min-h-screen px-6 sm:px-10 pt-8 pb-16">
      <div className="max-w-[960px] mx-auto">
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#141414]">{title}</h1>
        <p className="text-[13.5px] text-[#737373] mt-1">
          This section is part of the Creator Dashboard navigation shell.
        </p>

        <div className="mt-6 rounded-[16px] border border-[#EAEAEA] p-8 text-center">
          <p className="text-[14px] text-[#525252]">
            Active prototype focus: Login, Onboarding, Bookings &amp; Availability flows.
          </p>
          <button
            type="button"
            onClick={onGoToBookings}
            className="mt-4 h-[38px] px-4 rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[13px] font-medium cursor-pointer"
          >
            Go to Bookings
          </button>
        </div>
      </div>
    </div>
  );
};
