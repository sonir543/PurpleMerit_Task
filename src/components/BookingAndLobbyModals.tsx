import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { CallPricing, UpcomingCall } from '../types';
import { sanitizeText } from '../utils/security';

interface CallLobbyModalProps {
  call: UpcomingCall | null;
  onClose: () => void;
  onCompleteCall: (call: UpcomingCall) => void;
}

export const CallLobbyModal: React.FC<CallLobbyModalProps> = ({
  call,
  onClose,
  onCompleteCall,
}) => {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [inSession, setInSession] = useState(false);

  if (!call) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Call lobby with ${call.name}`}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[480px] bg-[#141414] text-white rounded-[20px] border border-[#2A2A2A] shadow-2xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              {inSession ? 'In call' : 'Green room · Lobby'}
            </span>
            <h2 className="text-[19px] font-bold mt-1">{call.name}</h2>
            <p className="text-[12.5px] text-[#A3A3A3]">
              {call.callMode} · {call.durationMin} min · Today {call.startTimeShort}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close lobby"
            onClick={onClose}
            className="text-[#A3A3A3] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Preview Surface */}
        <div className="mt-5 h-[220px] rounded-[14px] bg-[#222222] border border-[#333333] flex flex-col items-center justify-center relative overflow-hidden">
          {camOn ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-[#3A3A3A] flex items-center justify-center text-[20px] font-bold">
                {call.initial}
              </div>
              <p className="text-[12.5px] text-[#D4D4D4]">
                {inSession
                  ? `${call.name} is connected`
                  : `Camera ready · Waiting for ${call.name.split(' ')[0]}`}
              </p>
            </div>
          ) : (
            <p className="text-[13px] text-[#8E8E8E]">Camera is off</p>
          )}
        </div>

        {/* Media Controls */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMicOn((m) => !m)}
              className={`h-[40px] px-3.5 rounded-[10px] inline-flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                micOn ? 'bg-[#262626] text-white' : 'bg-[#7F1D1D] text-white'
              }`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              {micOn ? 'Mic on' : 'Muted'}
            </button>
            <button
              type="button"
              onClick={() => setCamOn((c) => !c)}
              className={`h-[40px] px-3.5 rounded-[10px] inline-flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                camOn ? 'bg-[#262626] text-white' : 'bg-[#7F1D1D] text-white'
              }`}
            >
              {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              {camOn ? 'Cam on' : 'Cam off'}
            </button>
          </div>

          {!inSession ? (
            <button
              type="button"
              onClick={() => setInSession(true)}
              className="h-[40px] px-5 rounded-[10px] bg-white hover:bg-[#F3F3F3] text-[#141414] text-[13px] font-semibold cursor-pointer"
            >
              Enter call
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onCompleteCall(call)}
              className="h-[40px] px-4 rounded-[10px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              End call
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface PublicBookingModalProps {
  open: boolean;
  creatorName: string;
  username: string;
  pricing: CallPricing;
  onClose: () => void;
  onSubmitNewBooking: (payload: {
    name: string;
    handle: string;
    type: 'fan' | 'brand';
    callMode: 'Video' | 'Voice';
    durationMin: number;
    price: number;
    message: string;
  }) => void;
}

export const PublicBookingModal: React.FC<PublicBookingModalProps> = ({
  open,
  creatorName,
  username,
  pricing,
  onClose,
  onSubmitNewBooking,
}) => {
  const [callerType, setCallerType] = useState<'fan' | 'brand'>('fan');
  const [callMode, setCallMode] = useState<'Video' | 'Voice'>('Video');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const price =
    callerType === 'brand'
      ? pricing.brandMinBudget
      : callMode === 'Video'
        ? pricing.videoPrice
        : pricing.voicePrice;
  const duration = callMode === 'Video' ? pricing.videoDuration : pricing.voiceDuration;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmitNewBooking({
      name: sanitizeText(name, 50),
      handle: sanitizeText(handle || `@${name.toLowerCase().replace(/\s+/g, '')}`, 40),
      type: callerType,
      callMode,
      durationMin: duration,
      price,
      message:
        sanitizeText(note, 250) ||
        'Looking forward to connecting on a 1:1 session!',
    });
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Public Booking Page Preview"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSubmitted(false);
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[450px] bg-white rounded-[18px] border border-[#EAEAEA] shadow-2xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#737373]">
              creator.link/{username || 'aisha'}
            </p>
            <h2 className="text-[18px] font-bold text-[#141414]">Book a 1:1 call with {creatorName}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
            className="text-[#737373] hover:text-[#141414] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 text-center py-4">
            <div className="w-11 h-11 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#141414] mt-3">
              Request sent to {creatorName}
            </h3>
            <p className="text-[12.5px] text-[#737373] mt-1">
              Check &ldquo;Needs your response&rdquo; on the Bookings dashboard to approve or
              decline it.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setHandle('');
                setNote('');
                onClose();
              }}
              className="mt-5 h-[38px] px-5 rounded-[10px] bg-[#141414] text-white text-[13px] font-medium cursor-pointer"
            >
              Back to dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {(['fan', 'brand'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCallerType(t)}
                  className={`h-[36px] rounded-[9px] text-[12.5px] font-medium capitalize cursor-pointer ${
                    callerType === t
                      ? 'bg-[#141414] text-white'
                      : 'bg-[#F5F5F5] text-[#525252]'
                  }`}
                >
                  I&apos;m a {t}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['Video', 'Voice'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCallMode(m)}
                  className={`h-[38px] rounded-[9px] border text-[12.5px] font-medium cursor-pointer ${
                    callMode === m
                      ? 'border-[#141414] bg-[#FAFAFA] text-[#141414]'
                      : 'border-[#E5E5E5] text-[#737373]'
                  }`}
                >
                  {m} · {m === 'Video' ? pricing.videoDuration : pricing.voiceDuration} min
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#262626] mb-1">Your name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Verma"
                className="w-full h-[40px] px-3 rounded-[9px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#262626] mb-1">
                Instagram / Brand handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@aarav"
                className="w-full h-[40px] px-3 rounded-[9px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#262626] mb-1">
                What would you like to discuss?
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share a quick topic..."
                className="w-full p-2.5 rounded-[9px] border border-[#E2E2E2] focus:border-[#141414] text-[13px] outline-none resize-none"
              />
            </div>

            <div className="rounded-[10px] bg-[#F7F7F7] px-3.5 py-2.5 flex items-center justify-between text-[12.5px]">
              <span className="inline-flex items-center gap-1.5 text-[#525252]">
                <Calendar className="w-3.5 h-3.5" />
                Sat, Oct 10 · 4:00 PM IST
              </span>
              <span className="font-bold text-[#141414]">
                ₹{price.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full h-[42px] rounded-[10px] bg-[#141414] hover:bg-[#262626] disabled:bg-[#E5E5E5] disabled:text-[#8E8E8E] text-white text-[13.5px] font-medium cursor-pointer"
            >
              Request call · ₹{price.toLocaleString('en-IN')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
