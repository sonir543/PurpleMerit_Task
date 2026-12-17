import React, { useState } from 'react';
import { Check, CreditCard, X } from 'lucide-react';
import { CallRequest } from '../types';
import { DECLINE_REASONS } from '../data/mockData';
import { sanitizeText } from '../utils/security';

interface DeclineRequestModalProps {
  request: CallRequest | null;
  onClose: () => void;
  onConfirmDecline: (
    request: CallRequest,
    reason: string,
    message: string,
    sendBookingLink: boolean
  ) => void;
}

export const DeclineRequestModal: React.FC<DeclineRequestModalProps> = ({
  request,
  onClose,
  onConfirmDecline,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>(DECLINE_REASONS[0]);
  const [message, setMessage] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);

  if (!request) return null;

  const firstName = request.name.split(' ')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmDecline(request, selectedReason, sanitizeText(message, 300), sendBookingLink);
    setMessage('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Decline ${firstName}'s request`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[495px] bg-white rounded-[16px] border border-[#EAEAEA] shadow-[0_24px_60px_rgba(0,0,0,0.16)] p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-bold text-[#141414]">
              Decline {firstName}&apos;s request?
            </h2>
            <p className="text-[12px] text-[#737373] mt-0.5">
              {request.dateLabel.split('·')[0].trim()} ·{' '}
              {request.dateLabel.split('·')[1]?.split('–')[0]?.trim() || '4:00 PM'} ·{' '}
              {request.callMode} · {request.durationMin} min · ₹
              {request.price.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="text-[#737373] hover:text-[#141414] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Reason Pills */}
        <div className="mt-5">
          <p className="text-[12.5px] font-medium text-[#141414] mb-2.5">Reason</p>
          <div className="flex flex-wrap gap-2">
            {DECLINE_REASONS.map((reason) => {
              const active = selectedReason === reason;
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141414] text-white border border-[#141414]'
                      : 'bg-white text-[#404040] border border-[#E2E2E2] hover:border-[#BDBDBD]'
                  }`}
                >
                  {reason}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Note */}
        <div className="mt-5">
          <label
            htmlFor="decline-message"
            className="block text-[12.5px] font-medium text-[#141414]"
          >
            Message for {firstName}{' '}
            <span className="font-normal text-[#8E8E8E]">(optional)</span>
          </label>
          <p className="text-[11.5px] text-[#737373] mt-0.5 mb-2">
            {firstName} will see this. A short note on why helps.
          </p>
          <div className="relative">
            <textarea
              id="decline-message"
              rows={3}
              maxLength={300}
              value={message}
              onChange={(e) => setMessage(sanitizeText(e.target.value, 300))}
              placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day — would love to chat another time!"`}
              className="w-full rounded-[10px] border-[1.5px] border-[#262626] p-3 pb-7 text-[13px] text-[#141414] placeholder:text-[#A3A3A3] outline-none resize-none"
            />
            <span className="absolute right-3 bottom-2.5 text-[11px] text-[#8E8E8E]">
              {message.length} / 300
            </span>
          </div>
        </div>

        {/* Send booking link checkbox */}
        <label className="mt-4 flex items-start gap-2.5 cursor-pointer select-none">
          <button
            type="button"
            role="checkbox"
            aria-checked={sendBookingLink}
            onClick={() => setSendBookingLink((v) => !v)}
            className={`mt-0.5 w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              sendBookingLink
                ? 'bg-[#141414] text-white border border-[#141414]'
                : 'bg-white border border-[#D4D4D4]'
            }`}
          >
            {sendBookingLink && <Check className="w-3 h-3 stroke-[3]" />}
          </button>
          <div>
            <span className="block text-[12.5px] font-medium text-[#141414]">
              Send my booking link so {firstName} can pick another time
            </span>
            <span className="block text-[11.5px] text-[#737373]">
              They&apos;ll see your open times for the next 30 days.
            </span>
          </div>
        </label>

        {/* Refund info box */}
        <div className="mt-4 rounded-[10px] bg-[#F7F7F7] px-3.5 py-2.5 flex items-center gap-2.5 text-[12px] text-[#525252]">
          <CreditCard className="w-3.5 h-3.5 text-[#737373] shrink-0" />
          <span>
            {firstName} gets her ₹{request.price.toLocaleString('en-IN')} back automatically. The
            slot opens up for others.
          </span>
        </div>

        {/* Footer Buttons */}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] px-4 rounded-[8px] border border-[#E2E2E2] bg-white hover:bg-[#F5F5F5] text-[13px] font-medium text-[#141414] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] px-4 rounded-[8px] bg-[#E85454] hover:bg-[#DC2626] text-white text-[13px] font-medium cursor-pointer"
          >
            Decline request
          </button>
        </div>
      </form>
    </div>
  );
};
