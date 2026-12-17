import React, { useRef, useState } from 'react';
import { AlertTriangle, Image as ImageIcon, Plus, User } from 'lucide-react';
import { AuthStep, UserProfile } from '../types';
import { INITIAL_TAKEN_USERNAMES } from '../data/mockData';
import {
  sanitizeText,
  sanitizeUsername,
  validateImageFile,
  validateUsername,
} from '../utils/security';

interface ProfileOnboardingModalProps {
  step: Extract<AuthStep, 'profile' | 'crop-photo' | 'upload-error'>;
  profile: UserProfile;
  onChangeProfile: (updated: UserProfile) => void;
  onStepChange: (step: AuthStep) => void;
  onComplete: () => void;
}

export const ProfileOnboardingModal: React.FC<ProfileOnboardingModalProps> = ({
  step,
  profile,
  onChangeProfile,
  onStepChange,
  onComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const [pendingRawImage, setPendingRawImage] = useState<string | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [zoom, setZoom] = useState<number>(1.15);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const firstNameClean = profile.firstName.trim();
  const lastNameClean = profile.lastName.trim();
  const usernameCheck = validateUsername(profile.username, INITIAL_TAKEN_USERNAMES);

  const canAttemptContinue = Boolean(
    firstNameClean && lastNameClean && profile.username.trim().length >= 3
  );

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setPhotoError(validation.error ?? 'This file is too large. Please use a PNG or JPG under 5MB.');
      return;
    }

    setPhotoError(null);
    setPendingFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) {
        onStepChange('upload-error');
        return;
      }
      if (file.name.toLowerCase().includes('network-fail')) {
        setPendingRawImage(result);
        onStepChange('upload-error');
        return;
      }
      setPendingRawImage(result);
      setZoom(1.15);
      setOffset({ x: 0, y: 0 });
      onStepChange('crop-photo');
    };
    reader.onerror = () => {
      onStepChange('upload-error');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCroppedPhoto = () => {
    if (!pendingRawImage) return;
    // Generate crisp cropped image via canvas if supported
    const img = new Image();
    img.onload = () => {
      try {
        const size = 300;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const drawScale = (size / minDim) * zoom;
          const drawW = img.width * drawScale;
          const drawH = img.height * drawScale;
          const dx = (size - drawW) / 2 + offset.x;
          const dy = (size - drawH) / 2 + offset.y;
          ctx.drawImage(img, dx, dy, drawW, drawH);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
          onChangeProfile({ ...profile, avatarUrl: dataUrl });
        } else {
          onChangeProfile({ ...profile, avatarUrl: pendingRawImage });
        }
      } catch {
        onChangeProfile({ ...profile, avatarUrl: pendingRawImage });
      }
      setPhotoError(null);
      onStepChange('profile');
    };
    img.onerror = () => {
      onChangeProfile({ ...profile, avatarUrl: pendingRawImage });
      setPhotoError(null);
      onStepChange('profile');
    };
    img.src = pendingRawImage;
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstNameClean || !lastNameClean) return;

    if (!profile.avatarUrl) {
      setPhotoError('A profile photo is required');
      return;
    }

    const uCheck = validateUsername(profile.username, INITIAL_TAKEN_USERNAMES);
    if (!uCheck.valid) {
      setUsernameError(uCheck.error ?? 'Invalid username');
      setUsernameSuggestions(uCheck.suggestions ?? []);
      return;
    }

    setPhotoError(null);
    setUsernameError(null);
    setUsernameSuggestions([]);
    onComplete();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Complete your profile"
      className="fixed inset-0 z-40 flex items-center justify-center bg-white/35 backdrop-blur-[2px] p-4"
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Upload profile photo"
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* PROFILE FORM VIEW (Pages 7, 8, 10, 20, 21, 26) */}
      {step === 'profile' && (
        <form
          onSubmit={handleContinue}
          className="w-full max-w-[440px] bg-white rounded-[20px] border border-[#EAEAEA] shadow-[0_20px_55px_-15px_rgba(0,0,0,0.12)] px-8 py-9"
          noValidate
        >
          <h2 className="text-[22px] font-bold tracking-[-0.025em] text-[#141414] text-center">
            Complete your profile
          </h2>
          <p className="text-[13px] text-[#737373] text-center mt-1 mb-6">
            This is how fans will see you.
          </p>

          {/* Avatar Picker */}
          <div className="flex flex-col items-center mb-5">
            <button
              type="button"
              onClick={triggerFilePicker}
              aria-label={profile.avatarUrl ? 'Replace profile photo' : 'Upload profile photo'}
              className={`relative w-[82px] h-[82px] rounded-full flex items-center justify-center cursor-pointer transition-all ${
                profile.avatarUrl
                  ? 'overflow-visible'
                  : photoError
                    ? 'bg-[#D9D9D9] border-[1.5px] border-[#141414]'
                    : 'bg-[#D9D9D9] hover:bg-[#CFCFCF]'
              }`}
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt="Profile preview"
                  className="w-full h-full rounded-full object-cover border border-[#E5E5E5]"
                />
              ) : (
                <>
                  <User className="w-8 h-8 text-[#666666] stroke-[1.6]" />
                  <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#262626] text-white flex items-center justify-center border-2 border-white">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                </>
              )}
            </button>

            {profile.avatarUrl && (
              <button
                type="button"
                onClick={triggerFilePicker}
                className="mt-2.5 text-[12px] font-medium text-[#525252] underline hover:text-[#141414] cursor-pointer"
              >
                Replace Photo
              </button>
            )}

            {photoError && (
              <p
                role="alert"
                className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#404040] text-center"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                <span>{photoError}</span>
              </p>
            )}
          </div>

          {/* First & Last Name */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label
                htmlFor="profile-first-name"
                className="block text-[11.5px] font-medium text-[#525252] mb-1.5"
              >
                First Name
              </label>
              <input
                id="profile-first-name"
                type="text"
                value={profile.firstName}
                onChange={(e) =>
                  onChangeProfile({
                    ...profile,
                    firstName: sanitizeText(e.target.value, 50),
                  })
                }
                placeholder="First name"
                className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#E2E2E2] focus:border-[#141414] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-last-name"
                className="block text-[11.5px] font-medium text-[#525252] mb-1.5"
              >
                Last Name
              </label>
              <input
                id="profile-last-name"
                type="text"
                value={profile.lastName}
                onChange={(e) =>
                  onChangeProfile({
                    ...profile,
                    lastName: sanitizeText(e.target.value, 50),
                  })
                }
                placeholder="Last name"
                className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#E2E2E2] focus:border-[#141414] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label
              htmlFor="profile-username"
              className="block text-[11.5px] font-medium text-[#525252] mb-1.5"
            >
              Username
            </label>
            <input
              id="profile-username"
              type="text"
              value={profile.username}
              onChange={(e) => {
                const cleaned = sanitizeUsername(e.target.value);
                onChangeProfile({ ...profile, username: cleaned });
                const check = validateUsername(cleaned, INITIAL_TAKEN_USERNAMES);
                if (cleaned.length >= 3 && !check.valid) {
                  setUsernameError(check.error ?? null);
                  setUsernameSuggestions(check.suggestions ?? []);
                } else {
                  setUsernameError(null);
                  setUsernameSuggestions([]);
                }
              }}
              placeholder="Choose a username"
              className={`w-full h-[44px] px-3.5 rounded-[10px] text-[14px] text-[#141414] placeholder:text-[#8E8E8E] outline-none ${
                usernameError
                  ? 'border-[1.5px] border-[#141414]'
                  : 'border border-[#E2E2E2] focus:border-[#141414]'
              }`}
            />

            {usernameError && (
              <div className="mt-2">
                <p role="alert" className="flex items-center gap-1.5 text-[11.5px] text-[#404040]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#404040]" />
                  <span>{usernameError}</span>
                </p>
                {usernameSuggestions.length > 0 && (
                  <div className="mt-1.5 flex items-center flex-wrap gap-1.5">
                    <span className="text-[11.5px] text-[#737373]">Try:</span>
                    {usernameSuggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => {
                          onChangeProfile({ ...profile, username: sug });
                          setUsernameError(null);
                          setUsernameSuggestions([]);
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] text-[11.5px] font-medium text-[#262626] cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-center text-[11.5px] text-[#737373] mt-4">
            creators.app/{profile.username || 'username'}
          </p>

          <button
            type="submit"
            disabled={!canAttemptContinue}
            className={`w-full h-[44px] mt-5 rounded-[10px] text-[13.5px] font-medium transition-colors ${
              !canAttemptContinue
                ? 'bg-[#E5E5E5] text-[#8E8E8E] cursor-not-allowed'
                : photoError
                  ? 'bg-[#8E8E8E] text-white cursor-pointer'
                  : usernameCheck.valid
                    ? 'bg-[#141414] hover:bg-[#262626] text-white cursor-pointer'
                    : 'bg-[#141414] text-white cursor-pointer'
            }`}
          >
            Continue
          </button>
        </form>
      )}

      {/* CROP PHOTO MODAL (Page 9) */}
      {step === 'crop-photo' && (
        <div className="w-full max-w-[440px] bg-white rounded-[20px] border border-[#EAEAEA] shadow-[0_20px_55px_-15px_rgba(0,0,0,0.14)] px-8 py-8">
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#141414] text-center">
            Crop your photo
          </h2>
          <p className="text-[12.5px] text-[#737373] text-center mt-1.5 mb-5 max-w-[300px] mx-auto">
            For best results, use a PNG or JPG image at least 300 × 300px.
          </p>

          {/* Interactive circular cropper */}
          <div
            onMouseDown={(e) => {
              setDragging(true);
              dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
            }}
            onMouseMove={(e) => {
              if (!dragging) return;
              setOffset({
                x: Math.max(-80, Math.min(80, e.clientX - dragStartRef.current.x)),
                y: Math.max(-80, Math.min(80, e.clientY - dragStartRef.current.y)),
              });
            }}
            onMouseUp={() => setDragging(false)}
            onMouseLeave={() => setDragging(false)}
            className="relative w-full aspect-square max-w-[340px] mx-auto rounded-[8px] overflow-hidden bg-[#1F1F1F] cursor-grab active:cursor-grabbing select-none"
          >
            {pendingRawImage && (
              <img
                src={pendingRawImage}
                alt={pendingFileName || 'Selected avatar'}
                draggable={false}
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                }}
                className="w-full h-full object-cover transition-transform duration-75"
              />
            )}
            {/* Dark vignette with circular cutout ring */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-[74%] h-[74%] rounded-full border-[2px] border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>
          </div>

          {/* Zoom slider */}
          <div className="flex items-center gap-3 mt-4 max-w-[340px] mx-auto">
            <ImageIcon className="w-3.5 h-3.5 text-[#737373] shrink-0" />
            <input
              type="range"
              aria-label="Zoom photo"
              min={1}
              max={2.4}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full accent-[#D4D4D4] cursor-pointer"
            />
            <ImageIcon className="w-4 h-4 text-[#404040] shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 max-w-[340px] mx-auto">
            <button
              type="button"
              onClick={() => onStepChange('profile')}
              className="h-[44px] rounded-[10px] text-[13.5px] font-medium text-[#525252] hover:bg-[#F5F5F5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCroppedPhoto}
              className="h-[44px] rounded-[10px] bg-[#262626] hover:bg-[#141414] text-white text-[13.5px] font-medium cursor-pointer"
            >
              Save Photo
            </button>
          </div>
        </div>
      )}

      {/* UPLOAD FAILED MODAL (Page 22) */}
      {step === 'upload-error' && (
        <div className="w-full max-w-[440px] bg-white rounded-[20px] border border-[#EAEAEA] shadow-[0_20px_55px_-15px_rgba(0,0,0,0.14)] px-8 py-8">
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#141414] text-center">
            Upload failed
          </h2>
          <p className="text-[12.5px] text-[#737373] text-center mt-1.5 mb-5">
            Check your connection and try again.
          </p>

          <div className="w-full aspect-square max-w-[340px] mx-auto rounded-[10px] bg-[#E8E8E8] flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-4 h-4 text-[#404040]" />
            </div>
            <span className="text-[13px] font-medium text-[#525252]">Upload failed</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 max-w-[340px] mx-auto">
            <button
              type="button"
              onClick={() => onStepChange('profile')}
              className="h-[44px] rounded-[10px] text-[13.5px] font-medium text-[#525252] hover:bg-[#F5F5F5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (pendingRawImage) {
                  onStepChange('crop-photo');
                } else {
                  triggerFilePicker();
                }
              }}
              className="h-[44px] rounded-[10px] bg-[#141414] hover:bg-[#262626] text-white text-[13.5px] font-medium cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
