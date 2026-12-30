import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cake,
  Check,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { BIRTHDAY_DETAILS, type MilestoneInfo } from '../data/birthday';
import { birthdayAudio } from '../utils/audioFoley';

type PuzzleTab = 'memory' | 'cake';

interface SurpriseModalProps {
  open: boolean;
  onClose: () => void;
  milestone: MilestoneInfo;
  onAllComplete: () => void;
  onOpenLetter: () => void;
}

/* ============================================================
   1. EASY MEMORY MATCH (4 cute pairs = 8 cards in a clean 4x2 grid)
   ============================================================ */
interface MemoryCard {
  id: number;
  pairId: string;
  symbol: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const MEMORY_ITEMS = [
  { pairId: 'blossom', symbol: '🌸', label: 'Spring Blossom' },
  { pairId: 'marigold', symbol: '🌼', label: 'Marigold' },
  { pairId: 'heart', symbol: '💖', label: 'Warm Heart' },
  { pairId: 'butterfly', symbol: '🦋', label: 'Butterfly' },
];

function createMemoryDeck(): MemoryCard[] {
  const doubled = [...MEMORY_ITEMS, ...MEMORY_ITEMS].map((item, idx) => ({
    id: idx,
    pairId: item.pairId,
    symbol: item.symbol,
    label: item.label,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

const MemoryMatch: React.FC<{
  allCompleted: boolean;
  onComplete: () => void;
  onNext: () => void;
  onOpenLetter: () => void;
}> = ({ allCompleted, onComplete, onNext, onOpenLetter }) => {
  const [cards, setCards] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const allMatched = useMemo(() => cards.every((c) => c.matched), [cards]);
  const prevMatched = useRef(false);

  useEffect(() => {
    if (allMatched && !prevMatched.current) {
      birthdayAudio.playCelebration();
      onComplete();
    }
    prevMatched.current = allMatched;
  }, [allMatched, onComplete]);

  const handleCardClick = (id: number) => {
    if (locked) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;

    birthdayAudio.playPop();
    const updated = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedIds, id];
    setCards(updated);
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [aId, bId] = nextFlipped;
      const a = updated.find((c) => c.id === aId);
      const b = updated.find((c) => c.id === bId);

      if (a && b && a.pairId === b.pairId) {
        birthdayAudio.playMatch();
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === aId || c.id === bId ? { ...c, matched: true, flipped: true } : c
            )
          );
          setFlippedIds([]);
          setLocked(false);
        }, 300);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === aId || c.id === bId ? { ...c, flipped: false } : c
            )
          );
          setFlippedIds([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  const resetGame = () => {
    setCards(createMemoryDeck());
    setFlippedIds([]);
    setMoves(0);
    setLocked(false);
    prevMatched.current = false;
  };

  return (
    <div className="flex flex-col items-center">
      <p className="text-center text-base sm:text-[17px] text-[#5e372c] italic max-w-md mb-5">
        Match these four cute pairs to reach the birthday cake.
      </p>

      <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-[400px]">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => handleCardClick(card.id)}
            aria-label={card.flipped || card.matched ? card.label : 'Flip memory card'}
            className={`memory-card aspect-square relative cursor-pointer ${
              card.flipped || card.matched ? 'is-flipped' : ''
            }`}
          >
            <div className="memory-card__inner">
              <div className="memory-card__front flex items-center justify-center bg-[#0f565b] border border-[#f4cb6a]/50 text-[#f7dca0]">
                <span className="text-xl">✦</span>
              </div>
              <div
                className={`memory-card__back flex flex-col items-center justify-center border ${
                  card.matched
                    ? 'bg-[#fae7c4] border-[#c98821]'
                    : 'bg-[#fffaf0] border-[#0f565b]/30'
                }`}
              >
                <span className="text-3xl sm:text-4xl leading-none">{card.symbol}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {allMatched ? (
        <div className="mt-5 flex flex-col items-center gap-3">
          <p className="font-display text-lg font-bold text-[#0f565b] text-center">
            {allCompleted
              ? `All matched in ${moves} tries! Your letter is unlocked.`
              : `All matched in ${moves} tries! One last wish awaits.`}
          </p>
          {allCompleted ? (
            <button
              type="button"
              onClick={onOpenLetter}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0f5f64] to-[#093b3f] text-[#fff8ec] border border-[#f4cb6a]/60 text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity shadow-md"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Your Birthday Letter</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0f565b] text-[#fff8ec] text-sm font-semibold hover:bg-[#0b4246] cursor-pointer transition-colors shadow-sm"
            >
              <span>Next: Make a Wish</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 flex items-center gap-3 text-sm">
          <span className="text-[#6d453a] font-semibold tabular-nums">Tries: {moves}</span>
          <span aria-hidden="true" className="text-[#c98821]">·</span>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0f565b]/30 text-[#0f565b] font-semibold hover:bg-[#0f565b]/8 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================
   2. MAKE A WISH — INTERACTIVE BIRTHDAY CAKE → UNLOCKS FULL LETTER
   ============================================================ */
const BirthdayCakeWish: React.FC<{
  milestone: MilestoneInfo;
  memoryDone: boolean;
  onGoToMemory: () => void;
  onComplete: () => void;
  onOpenLetter: () => void;
}> = ({ milestone, memoryDone, onGoToMemory, onComplete, onOpenLetter }) => {
  const [lit, setLit] = useState<boolean[]>([true, true, true, true, true]);
  const [wishText, setWishText] = useState('');

  const litCount = lit.filter(Boolean).length;
  const allOut = litCount === 0;
  const prevOut = useRef(false);

  useEffect(() => {
    if (allOut && !prevOut.current) {
      birthdayAudio.playCelebration();
      onComplete();
    }
    prevOut.current = allOut;
  }, [allOut, onComplete]);

  const toggleCandle = (idx: number) => {
    if (!lit[idx]) return;
    birthdayAudio.playBlowOut();
    setLit((prev) => prev.map((v, i) => (i === idx ? false : v)));
  };

  const blowAll = () => {
    if (allOut) return;
    birthdayAudio.playBlowOut();
    setLit([false, false, false, false, false]);
  };

  const relight = () => {
    birthdayAudio.playPop();
    setLit([true, true, true, true, true]);
    prevOut.current = false;
  };

  return (
    <div className="flex flex-col items-center">
      <p className="text-center text-base sm:text-[17px] text-[#5e372c] italic max-w-md mb-2">
        Make a wish for year {milestone.age}, blow out the candles, and open your birthday letter.
      </p>

      <div className="relative w-full max-w-[290px] pt-3 pb-1 flex justify-center">
        <svg viewBox="0 0 280 220" className="w-full h-auto overflow-visible">
          {allOut && (
            <g className="cake-confetti">
              {[
                { x: 52, y: 40, c: '#eb6d2f' },
                { x: 92, y: 24, c: '#0f565b' },
                { x: 140, y: 18, c: '#eab242' },
                { x: 194, y: 28, c: '#b8253c' },
                { x: 230, y: 44, c: '#1b7e82' },
                { x: 74, y: 66, c: '#e08e36' },
                { x: 212, y: 68, c: '#c94452' },
              ].map((s, i) => (
                <circle
                  key={i}
                  cx={s.x}
                  cy={s.y}
                  r="4.5"
                  fill={s.c}
                  className="cake-sparkle"
                  style={{ animationDelay: `${i * 0.08}s` }}
                />
              ))}
            </g>
          )}

          {[78, 109, 140, 171, 202].map((cx, i) => (
            <g
              key={cx}
              transform={`translate(${cx}, 46)`}
              onClick={() => toggleCandle(i)}
              className={lit[i] ? 'cursor-pointer' : ''}
            >
              <rect x="-5" y="16" width="10" height="36" rx="3" fill={i % 2 === 0 ? '#f6d178' : '#f29f7e'} />
              <path d="M-5 24 L5 29 M-5 36 L5 41" stroke="rgba(255,255,255,0.65)" strokeWidth="2" />
              <line x1="0" y1="10" x2="0" y2="16" stroke="#3c1f1a" strokeWidth="1.6" />
              {lit[i] ? (
                <g className="candle-flame" style={{ animationDelay: `${i * 0.14}s` }}>
                  <ellipse cx="0" cy="2" rx="8" ry="12" fill="rgba(244, 180, 72, 0.35)" />
                  <path d="M0 -10 C 6 -2, 6 7, 0 10 C -6 7, -6 -2, 0 -10 Z" fill="#eb6d2f" />
                  <path d="M0 -5 C 3 0, 3 6, 0 8 C -3 6, -3 0, 0 -5 Z" fill="#fff2b2" />
                </g>
              ) : (
                <path
                  d="M0 10 Q -5 0, 2 -10 T -2 -26"
                  fill="none"
                  stroke="rgba(120,110,104,0.45)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="candle-smoke"
                />
              )}
            </g>
          ))}

          <rect x="64" y="96" width="152" height="44" rx="12" fill="#0f565b" />
          <path
            d="M64 108 Q 84 128, 102 108 T 140 108 T 178 108 T 216 108 L216 98 Q 216 92, 206 92 L74 92 Q 64 92, 64 98 Z"
            fill="#fff5e0"
          />
          {[88, 118, 148, 178, 198].map((x) => (
            <circle key={x} cx={x} cy="128" r="3" fill="#eab242" />
          ))}

          <rect x="42" y="136" width="196" height="58" rx="14" fill="#b8253c" />
          <path
            d="M42 148 Q 68 168, 92 148 T 140 148 T 188 148 T 238 148 L238 140 Q 238 134, 226 134 L54 134 Q 42 134, 42 140 Z"
            fill="#f7d694"
          />
          <text
            x="140"
            y="177"
            textAnchor="middle"
            fill="#fff8ec"
            fontSize="22"
            fontWeight="700"
            fontFamily="Fraunces, Georgia, serif"
          >
            {milestone.age}
          </text>

          <ellipse cx="140" cy="198" rx="116" ry="11" fill="#e5d0b3" stroke="#c98821" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="w-full max-w-[340px] mt-1">
        <input
          type="text"
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          placeholder="Type a quiet birthday wish (optional)..."
          className="w-full px-4 py-2 text-center text-sm bg-[#fffaf0] border border-[#0f565b]/25 text-[#3c1f1a] placeholder:text-[#967367] focus:outline-none focus:border-[#0f565b]"
        />
      </div>

      <div className="mt-4 flex flex-col items-center gap-3">
        {allOut ? (
          <>
            <p className="font-display text-lg font-bold text-[#9c2336] text-center">
              Happy {milestone.ordinal} Birthday, {BIRTHDAY_DETAILS.shortName}!
            </p>
            <p className="text-sm italic text-[#0f565b] text-center max-w-sm">
              {memoryDone
                ? wishText.trim()
                  ? `May "${wishText.trim()}" gently bloom into reality this year. Your birthday letter is unlocked!`
                  : 'All surprises completed! Your birthday letter is unlocked.'
                : 'Finish Memory Match to unlock your birthday letter.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              {memoryDone ? (
                <button
                  type="button"
                  onClick={onOpenLetter}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0f5f64] to-[#093b3f] text-[#fff8ec] border border-[#f4cb6a]/60 text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity shadow-md"
                >
                  <BookOpen className="w-4 h-4" />
                  Open Your Birthday Letter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGoToMemory}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0f565b] text-[#fff8ec] text-sm font-semibold hover:bg-[#0b4246] cursor-pointer transition-colors shadow-sm"
                >
                  <span>Go to Memory Match</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={relight}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0f565b]/30 text-[#0f565b] text-sm font-semibold hover:bg-[#0f565b]/8 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Relight
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={blowAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0f565b] text-[#fff8ec] text-sm font-semibold hover:bg-[#0b4246] cursor-pointer transition-colors shadow-sm"
          >
            <Cake className="w-4 h-4" />
            Blow out {litCount === 5 ? 'all candles' : `remaining (${litCount})`}
          </button>
        )}
      </div>
    </div>
  );
};

/* ============================================================
   MAIN SURPRISE MODAL (2 Easy Steps → Opens the Birthday Letter)
   ============================================================ */
export const SurpriseModal: React.FC<SurpriseModalProps> = ({
  open,
  onClose,
  milestone,
  onAllComplete,
  onOpenLetter,
}) => {
  const [tab, setTab] = useState<PuzzleTab>('memory');
  const [done, setDone] = useState<Record<PuzzleTab, boolean>>({
    memory: false,
    cake: false,
  });
  const closeRef = useRef<HTMLButtonElement>(null);

  const allCompleted = done.memory && done.cake;

  useEffect(() => {
    if (allCompleted) {
      onAllComplete();
    }
  }, [allCompleted, onAllComplete]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const markDone = (key: PuzzleTab) => {
    setDone((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const openFullLetter = () => {
    onClose();
    onOpenLetter();
  };

  const tabs: Array<{ id: PuzzleTab; step: string; label: string; icon: React.ReactNode }> = [
    { id: 'memory', step: '1', label: 'Memory Match', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'cake', step: '2', label: 'Make a Wish', icon: <Cake className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surprise-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="letter-sheet max-w-[700px] p-6 sm:p-8">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close puzzles"
          className="absolute top-4 right-4 inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-[#0f565b] hover:text-[#082f32] cursor-pointer"
        >
          <span className="hidden sm:inline">Close</span>
          <X className="w-4 h-4" />
        </button>

        <header className="pb-5 mb-5 border-b border-[var(--hairline)] pr-12">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#0f565b]">
            {allCompleted
              ? 'All Unlocked · Your Letter Is Ready'
              : 'Finish Both Easy Surprises to Unlock Your Letter'}
          </p>
          <h2
            id="surprise-title"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#3c1f1a]"
          >
            Little Puzzles &amp; Wishes for {BIRTHDAY_DETAILS.shortName}
          </h2>
        </header>

        {/* Clean 2-step segmented bar */}
        <nav
          className="grid grid-cols-2 gap-1.5 p-1 bg-[#f0dfc2] border border-[#c98821]/25 mb-6"
          aria-label="Choose a birthday puzzle step"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            const completed = done[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  birthdayAudio.playPop();
                  setTab(item.id);
                }}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0f565b] text-[#fff8ec] shadow-sm'
                    : 'text-[#4e2a20] hover:bg-[#fff6e6]/70'
                }`}
              >
                {completed ? (
                  <Check className="w-3.5 h-3.5 text-[#f4cb6a]" />
                ) : (
                  <span className="opacity-70">{item.step}.</span>
                )}
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="min-h-[340px] flex flex-col justify-center">
          {tab === 'memory' && (
            <MemoryMatch
              allCompleted={allCompleted}
              onComplete={() => markDone('memory')}
              onNext={() => {
                birthdayAudio.playPop();
                setTab('cake');
              }}
              onOpenLetter={openFullLetter}
            />
          )}
          {tab === 'cake' && (
            <BirthdayCakeWish
              milestone={milestone}
              memoryDone={done.memory}
              onGoToMemory={() => {
                birthdayAudio.playPop();
                setTab('memory');
              }}
              onComplete={() => markDone('cake')}
              onOpenLetter={openFullLetter}
            />
          )}
        </div>
      </div>
    </div>
  );
};
