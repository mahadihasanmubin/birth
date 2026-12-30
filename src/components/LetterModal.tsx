import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { BIRTHDAY_DETAILS, type MilestoneInfo } from '../data/birthday';

interface LetterModalProps {
  open: boolean;
  onClose: () => void;
  milestone: MilestoneInfo;
}

export const LetterModal: React.FC<LetterModalProps> = ({
  open,
  onClose,
  milestone,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="letter-sheet overflow-hidden">
        {/* Close button overlaid cleanly over top-right corner */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close letter"
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold tracking-wider text-[#fff8ec] bg-[#0b3e42]/80 hover:bg-[#082e31] border border-[#f0cb75]/45 backdrop-blur-md transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Close</span>
          <X className="w-4 h-4" />
        </button>

        {/* Full panoramic portrait hero band honoring the 16:9 composition */}
        <figure className="relative w-full aspect-[16/9] max-h-[370px] overflow-hidden bg-[#0e474b]">
          <img
            src={BIRTHDAY_DETAILS.photoUrl}
            alt={`Portrait of ${BIRTHDAY_DETAILS.fullName} framed by vibrant marigold and ivory flowers`}
            className="w-full h-full object-cover object-[center_22%]"
            referrerPolicy="no-referrer"
          />
          {/* Measured gradient scrim for effortless legibility */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#082e31]/90 via-[#082e31]/22 to-transparent"
            aria-hidden="true"
          />
          <figcaption className="absolute inset-x-0 bottom-0 px-6 sm:px-10 lg:px-12 pb-6 sm:pb-7">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-semibold tracking-[0.16em] text-[#f6d992]">
              <span>{BIRTHDAY_DETAILS.birthDateFormatted}</span>
              <span aria-hidden="true">·</span>
              <span>{milestone.ordinal} Birthday</span>
              <span aria-hidden="true">·</span>
              <span>{milestone.celebrationDateLabel}</span>
            </div>
            <h2
              id="letter-title"
              className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#fff9ef]"
              style={{ textWrap: 'balance', textShadow: '0 2px 16px rgba(6,28,30,0.55)' }}
            >
              {BIRTHDAY_DETAILS.fullName}
            </h2>
          </figcaption>
        </figure>

        {/* Temple-gold hairline accent rule */}
        <div
          className="h-[2px] w-full bg-gradient-to-r from-[#0f5e63] via-[#d8992e] to-[#b52c3e]"
          aria-hidden="true"
        />

        {/* Editorial reading layout */}
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left archival details rail */}
            <aside className="md:col-span-4 space-y-5">
              <div className="pb-4 border-b border-[var(--hairline)]">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#0f5e63]">
                  Keepsake Edition
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#9c2336] tabular-nums">
                  {milestone.age} Years
                </p>
                <p className="text-sm italic text-[#6d4c42]">
                  {milestone.isToday
                    ? 'Celebrating today'
                    : milestone.daysUntil === 1
                    ? 'Celebrating tomorrow'
                    : `${milestone.daysUntil} days to the celebration`}
                </p>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--hairline)] pb-2.5">
                  <dt className="text-[#785348] italic">Born</dt>
                  <dd className="font-semibold text-[#2d1d18] tabular-nums">
                    {BIRTHDAY_DETAILS.birthDateFormatted}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--hairline)] pb-2.5">
                  <dt className="text-[#785348] italic">Milestone</dt>
                  <dd className="font-semibold text-[#2d1d18] tabular-nums">
                    {milestone.ordinal} Birthday
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#785348] italic">Year</dt>
                  <dd className="font-semibold text-[#2d1d18] tabular-nums">
                    {milestone.celebrationYear}
                  </dd>
                </div>
              </dl>

              {/* Quiet decorative floral motif matching the portrait's marigold + teal colors */}
              <div className="pt-2 hidden md:block" aria-hidden="true">
                <svg viewBox="0 0 180 54" className="w-40 h-auto opacity-85">
                  <line x1="0" y1="27" x2="62" y2="27" stroke="#c98b22" strokeWidth="1" strokeOpacity="0.55" />
                  <g transform="translate(90, 27)">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="0"
                        cy="-10"
                        rx="4.2"
                        ry="7.5"
                        fill={deg % 90 === 0 ? '#e05a2b' : '#e6a838'}
                        opacity="0.88"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                    <circle cx="0" cy="0" r="4.2" fill="#0f5e63" />
                    <circle cx="0" cy="0" r="1.8" fill="#f7e2a8" />
                  </g>
                  <line x1="118" y1="27" x2="180" y2="27" stroke="#c98b22" strokeWidth="1" strokeOpacity="0.55" />
                </svg>
              </div>
            </aside>

            {/* Right letter prose column */}
            <div className="md:col-span-8 flex flex-col justify-between">
              <div>
                <p className="font-script text-[2.45rem] sm:text-[2.85rem] leading-tight text-[#a82438] mb-5">
                  {BIRTHDAY_DETAILS.greetingLine}
                </p>

                <div className="space-y-5 text-[18px] sm:text-[19px] leading-[1.8] text-[#35201a] max-w-[62ch]">
                  {BIRTHDAY_DETAILS.paragraphs.map((para, idx) => (
                    <p key={idx} className={idx === 0 ? 'letter-dropcap' : undefined}>
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              <footer className="mt-10 pt-6 border-t border-[var(--hairline)]">
                <p className="italic text-[17px] text-[#0f5e63] font-semibold">
                  {BIRTHDAY_DETAILS.signatureLead}
                </p>
                <p className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-[#3a1b1e] leading-snug">
                  {BIRTHDAY_DETAILS.signatureName}
                </p>
              </footer>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
