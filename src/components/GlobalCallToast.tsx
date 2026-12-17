import React from 'react';
import { Video, X } from 'lucide-react';
import { CallTimingState, UpcomingCall } from '../types';

interface GlobalCallToastProps {
  call: UpcomingCall | null;
  timingState: CallTimingState;
  visible: boolean;
  onDismiss: () => void;
  onRemindLater: () => void;
  onJoinOrLobby: (call: UpcomingCall) => void;
}

export const GlobalCallToast: React.FC<GlobalCallToastProps> = ({
  call,
  timingState,
  visible,
  onDismiss,
  onRemindLater,
  onJoinOrLobby,
}) => {
  if (!visible || !call || timingState === 'later') return null;

  const firstName = call.name.split(' ')[0];
  const isLive = timingState === 'live';

  return (
    <div
      role="alertdialog"
      aria-label={isLive ? 'Call has started' : 'Upcoming call reminder'}
      className="fixed top-4 right-5 z-40 w-[340px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-[0_18px_45px_rgba(0,0,0,0.12)] p-4"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F2F2F2] text-[#525252] text-[13px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
            {call.initial}
          </div>
          <div>
            {isLive ? (
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.06em] uppercase text-[#DC2626]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                LIVE NOW
              </p>
            ) : (
              <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#8E8E8E]">
                STARTS IN 10 MIN
              </p>
            )}
            <h3 className="text-[14px] font-semibold text-[#141414] leading-[1.3] mt-0.5">
              {isLive
                ? `${firstName} is waiting — your call has started`
                : `Your call with ${firstName} is coming up`}
            </h3>
            <p className="text-[11.5px] text-[#737373] mt-0.5">
              {call.name} · {call.callMode} · {call.durationMin} min
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close notification"
          onClick={onDismiss}
          className="text-[#8E8E8E] hover:text-[#141414] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        {isLive ? (
          <>
            <button
              type="button"
              onClick={onDismiss}
              className="h-[36px] rounded-[9px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[12px] font-medium text-[#141414] cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => onJoinOrLobby(call)}
              className="h-[36px] rounded-[9px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              Join now
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onRemindLater}
              className="h-[36px] rounded-[9px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[12px] font-medium text-[#141414] cursor-pointer"
            >
              Remind me in 5 min
            </button>
            <button
              type="button"
              onClick={() => onJoinOrLobby(call)}
              className="h-[36px] rounded-[9px] bg-[#141414] hover:bg-[#262626] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              Open lobby
            </button>
          </>
        )}
      </div>
    </div>
  );
};
