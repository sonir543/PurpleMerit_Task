import React from 'react';

interface LandingPageProps {
  isBlurred: boolean;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ isBlurred, onOpenAuth }) => {
  return (
    <div
      className={`min-h-screen bg-white text-[#141414] transition-all duration-300 ${
        isBlurred ? 'blur-[6px] opacity-65 pointer-events-none select-none scale-[1.005]' : ''
      }`}
    >
      {/* Top Navbar */}
      <header className="w-full bg-white border-b border-[#F2F2F2]">
        <div className="max-w-[1380px] mx-auto h-[64px] px-6 sm:px-10 flex items-center justify-between">
          {/* Logo placeholder */}
          <button
            type="button"
            aria-label="Creators.app Home"
            onClick={() => onOpenAuth('signin')}
            className="w-[106px] h-[22px] bg-[#C4C4C4] rounded-[2px] cursor-pointer hover:opacity-80 transition-opacity"
          />

          {/* Center Nav */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'].map((item) => (
              <a
                key={item}
                href="#placeholder"
                onClick={(e) => {
                  e.preventDefault();
                }}
                className="text-[13px] font-normal text-[#737373] hover:text-[#141414] transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          {/* Right Auth Actions */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="text-[13px] font-medium text-[#141414] hover:text-[#525252] transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="bg-[#141414] hover:bg-[#2A2A2A] text-white text-[13px] font-medium px-4 py-2 rounded-[6px] transition-colors cursor-pointer"
            >
              Join as a Creator
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-[980px] mx-auto px-6 pt-[76px] pb-20 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-[#8E8E8E] mb-4">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="text-[40px] sm:text-[50px] font-bold leading-[1.12] tracking-[-0.03em] text-[#262626] max-w-[660px] mx-auto">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.55] text-[#6B6B6B] max-w-[490px] mx-auto">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>

        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="bg-[#3D3D3D] hover:bg-[#141414] text-white text-[13px] font-medium px-6 py-2.5 rounded-[5px] transition-colors cursor-pointer"
          >
            Get Started
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="bg-white border border-[#D4D4D4] hover:border-[#A3A3A3] text-[#404040] text-[13px] font-medium px-6 py-2.5 rounded-[5px] transition-colors cursor-pointer"
          >
            Learn More
          </button>
        </div>

        {/* Image Placeholder */}
        <div
          aria-label="Hero showcase placeholder"
          className="mt-8 w-full h-[380px] sm:h-[430px] bg-[#D6D6D6] flex items-center justify-center"
        >
          <span className="text-[12px] font-medium tracking-[0.06em] uppercase text-[#7A7A7A]">
            IMAGE PLACEHOLDER
          </span>
        </div>
      </main>
    </div>
  );
};
