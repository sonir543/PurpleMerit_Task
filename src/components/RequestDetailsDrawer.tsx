import React from 'react';
import { Calendar, Clock, CreditCard, Phone, Video, X } from 'lucide-react';
import { CallRequest } from '../types';

interface RequestDetailsDrawerProps {
  request: CallRequest | null;
  onClose: () => void;
  onAccept: (req: CallRequest) => void;
  onDecline: (req: CallRequest) => void;
}

export const RequestDetailsDrawer: React.FC<RequestDetailsDrawerProps> = ({
  request,
  onClose,
  onAccept,
  onDecline,
}) => {
  if (!request) return null;

  const firstName = request.name.split(' ')[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Request details for ${request.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-40 bg-black/20 flex justify-end"
    >
      <div className="w-full max-w-[420px] bg-white h-full shadow-[-16px_0_45px_rgba(0,0,0,0.1)] flex flex-col justify-between">
        <div className="overflow-y-auto">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#EFEFEF] flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#F2F2F2] text-[#525252] text-[14px] font-semibold flex items-center justify-center shrink-0">
                {request.initial}
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[#141414] leading-tight">
                  {request.name}
                </h2>
                <p className="text-[12px] text-[#737373] mt-0.5">
                  {request.handle} · {request.memberSince}
                </p>
                <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#F3F3F3] text-[11px] font-medium text-[#525252]">
                    {request.badgeText}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[11px] font-medium text-[#B45309]">
                    <Clock className="w-3 h-3" />
                    Respond in {request.respondInHours}h
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close details"
              onClick={onClose}
              className="text-[#737373] hover:text-[#141414] p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Details */}
          <div className="px-6 py-5 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-[8px] bg-[#F5F5F5] flex items-center justify-center shrink-0 mt-0.5">
                {request.callMode === 'Video' ? (
                  <Video className="w-3.5 h-3.5 text-[#525252]" />
                ) : (
                  <Phone className="w-3.5 h-3.5 text-[#525252]" />
                )}
              </div>
              <div>
                <p className="text-[11px] text-[#8E8E8E]">Call</p>
                <p className="text-[13.5px] font-semibold text-[#141414] mt-0.5">
                  {request.callMode} call · {request.durationMin} min
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-[8px] bg-[#F5F5F5] flex items-center justify-center shrink-0 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-[#525252]" />
              </div>
              <div>
                <p className="text-[11px] text-[#8E8E8E]">When</p>
                <p className="text-[13.5px] font-semibold text-[#141414] mt-0.5">
                  {request.dateFullLabel}
                </p>
                {request.overlapNote && (
                  <p className="text-[11.5px] text-[#737373] mt-1">
                    {request.overlapNote.replace('·', '—')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-[8px] bg-[#F5F5F5] flex items-center justify-center shrink-0 mt-0.5">
                <CreditCard className="w-3.5 h-3.5 text-[#525252]" />
              </div>
              <div>
                <p className="text-[11px] text-[#8E8E8E]">Payment</p>
                <p className="text-[13.5px] font-semibold text-[#141414] mt-0.5">
                  ₹{request.price.toLocaleString('en-IN')} paid
                </p>
                <p className="text-[11.5px] text-[#737373] mt-1 leading-[1.45]">
                  Held safely until you accept. Refunded to {firstName} automatically if you
                  decline.
                </p>
              </div>
            </div>

            {/* Fan message */}
            <div className="bg-[#F7F7F7] rounded-[12px] p-4 mt-2">
              <p className="text-[11.5px] font-medium text-[#737373] mb-1.5">
                Message from {firstName}
              </p>
              <p className="text-[13px] text-[#262626] leading-[1.5]">
                &ldquo;{request.message}&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-4 border-t border-[#EFEFEF] flex items-center justify-end gap-2.5 bg-white">
          <button
            type="button"
            onClick={() => onDecline(request)}
            className="h-[38px] px-4 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[13px] font-medium text-[#141414] cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => onAccept(request)}
            className="h-[38px] px-5 rounded-[8px] bg-[#141414] hover:bg-[#262626] text-[13px] font-medium text-white cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};
