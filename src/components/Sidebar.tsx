import React, { useState } from 'react';
import {
  BarChart2,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  Wallet,
  Zap,
} from 'lucide-react';
import { SidebarTab, UserProfile } from '../types';

interface SidebarProps {
  activeTab: SidebarTab;
  profile: UserProfile;
  onSelectTab: (tab: SidebarTab) => void;
  onOpenWebsitePreview: () => void;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  profile,
  onSelectTab,
  onOpenWebsitePreview,
  onSignOut,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const initials =
    `${profile.firstName?.[0] || 'A'}${profile.lastName?.[0] || 'K'}`.toUpperCase();
  const fullName =
    profile.firstName && profile.lastName
      ? `${profile.firstName} ${profile.lastName}`
      : 'Karina Dang';

  const navGroups: Array<{
    title: string;
    items: Array<{
      id: SidebarTab;
      label: string;
      icon: React.ReactNode;
      badge?: number;
    }>;
  }> = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
        { id: 'bookings', label: 'Bookings', icon: <CalendarDays className="w-4 h-4" /> },
        { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
        { id: 'analytics', label: 'Analytics', icon: <BarChart2 className="w-4 h-4" /> },
      ],
    },
    {
      title: 'MAIN',
      items: [
        {
          id: 'brands',
          label: 'Brands & Work',
          icon: <Handshake className="w-4 h-4" />,
          badge: 3,
        },
        { id: 'dm-automation', label: 'DM Automation', icon: <Zap className="w-4 h-4" /> },
        {
          id: 'scheduling',
          label: 'Scheduling Posts',
          icon: <ImageIcon className="w-4 h-4" />,
        },
      ],
    },
    {
      title: 'MORE',
      items: [
        { id: 'wallet', label: 'Wallet & Earnings', icon: <Wallet className="w-4 h-4" /> },
        { id: 'learn', label: 'Learn & Earn', icon: <BookOpen className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <aside className="w-[232px] shrink-0 bg-[#FAFAFA] border-r border-[#EAEAEA] flex flex-col justify-between min-h-screen px-3.5 py-5 select-none">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <span className="w-[22px] h-[22px] rounded-[6px] bg-[#141414] inline-block shrink-0" />
          <span className="text-[15px] font-bold tracking-[-0.02em] text-[#141414]">
            Creators.app
          </span>
        </div>

        {/* YOUR WEBSITE */}
        <div className="mb-6">
          <p className="px-2 text-[10px] font-medium tracking-[0.06em] uppercase text-[#8E8E8E] mb-2">
            YOUR WEBSITE
          </p>
          <button
            type="button"
            onClick={onOpenWebsitePreview}
            className="w-full bg-white border border-[#E6E6E6] hover:border-[#D4D4D4] rounded-[12px] px-2.5 py-2 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#1F1F1F] text-white text-[10.5px] font-semibold flex items-center justify-center shrink-0 overflow-hidden">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <span className="text-[12.5px] font-medium text-[#262626] truncate">
                creators.app/{profile.username || 'aanya'}
              </span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E8E8E] shrink-0" />
          </button>
        </div>

        {/* Nav Groups */}
        <nav aria-label="Dashboard Navigation" className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-2 text-[10px] font-medium tracking-[0.06em] uppercase text-[#8E8E8E] mb-1.5">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab(item.id)}
                      className={`w-full px-2.5 py-2 rounded-[10px] flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white border border-[#E8E8E8] text-[#141414] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                          : 'border border-transparent text-[#525252] hover:bg-[#F1F1F1] hover:text-[#141414]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className={isActive ? 'text-[#141414]' : 'text-[#737373]'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span className="w-[18px] h-[18px] rounded-full bg-[#3A3A3A] text-white text-[10px] font-semibold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Profile Card */}
      <div className="relative pt-4">
        {accountMenuOpen && (
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#E5E5E5] rounded-[12px] shadow-lg p-1.5 z-20">
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                onSignOut();
              }}
              className="w-full px-3 py-2 rounded-[8px] flex items-center gap-2 text-[12.5px] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out to Landing
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountMenuOpen((o) => !o)}
          className="w-full bg-white border border-[#E6E6E6] hover:border-[#D4D4D4] rounded-[12px] px-2.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#1F1F1F] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {initials}
            </span>
            <span className="text-left min-w-0">
              <span className="block text-[12.5px] font-medium text-[#141414] truncate">
                {fullName}
              </span>
              <span className="block text-[10.5px] text-[#8E8E8E] truncate">
                {profile.email || 'aanya@example.com'}
              </span>
            </span>
          </span>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#8E8E8E] shrink-0" />
        </button>
      </div>
    </aside>
  );
};
