import React from 'react';

/**
 * Cute floating butterflies & golden fireflies drifting over the blooming tree
 * in matching portrait colors (marigold, peacock teal, crimson, ivory gold).
 */
const BUTTERFLIES = [
  { id: 1, top: '22%', left: '54%', size: 28, primary: '#eb6d2f', accent: '#f6d178', delay: '0s', dur: '11s' },
  { id: 2, top: '36%', left: '76%', size: 22, primary: '#1b7e82', accent: '#ffe6ab', delay: '-3.5s', dur: '13s' },
  { id: 3, top: '52%', left: '62%', size: 20, primary: '#c73247', accent: '#f7d694', delay: '-6s', dur: '12s' },
  { id: 4, top: '18%', left: '28%', size: 24, primary: '#e9ad3b', accent: '#fff4d6', delay: '-2s', dur: '14s' },
];

const FIREFLIES = [
  { id: 1, top: '24%', left: '46%', size: 6, delay: '0s', dur: '4.5s' },
  { id: 2, top: '42%', left: '84%', size: 5, delay: '1.2s', dur: '3.8s' },
  { id: 3, top: '58%', left: '50%', size: 6, delay: '2.1s', dur: '5.1s' },
  { id: 4, top: '30%', left: '68%', size: 4, delay: '0.6s', dur: '4.2s' },
  { id: 5, top: '66%', left: '78%', size: 5, delay: '1.8s', dur: '4.7s' },
  { id: 6, top: '16%', left: '60%', size: 5, delay: '2.8s', dur: '3.9s' },
  { id: 7, top: '48%', left: '34%', size: 4, delay: '1.4s', dur: '4.6s' },
];

export const CuteButterflies: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div className="cute-ambient" aria-hidden="true">
      {FIREFLIES.map((f) => (
        <span
          key={f.id}
          className="cute-firefly"
          style={{
            top: f.top,
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
        />
      ))}

      {BUTTERFLIES.map((b) => (
        <div
          key={b.id}
          className="cute-butterfly-path"
          style={{
            top: b.top,
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: b.delay,
            animationDuration: b.dur,
          }}
        >
          <svg viewBox="0 0 40 36" className="cute-butterfly-svg">
            {/* Left wing */}
            <g className="bf-wing-l">
              <path
                d="M20 18 C 12 4, 2 6, 4 16 C 5 22, 13 22, 20 19 Z"
                fill={b.primary}
                opacity="0.92"
              />
              <path
                d="M20 19 C 12 22, 6 28, 12 31 C 16 32, 19 26, 20 20 Z"
                fill={b.accent}
                opacity="0.92"
              />
              <circle cx="10" cy="14" r="2" fill="#fff8ec" opacity="0.7" />
            </g>
            {/* Right wing */}
            <g className="bf-wing-r">
              <path
                d="M20 18 C 28 4, 38 6, 36 16 C 35 22, 27 22, 20 19 Z"
                fill={b.primary}
                opacity="0.92"
              />
              <path
                d="M20 19 C 28 22, 34 28, 28 31 C 24 32, 21 26, 20 20 Z"
                fill={b.accent}
                opacity="0.92"
              />
              <circle cx="30" cy="14" r="2" fill="#fff8ec" opacity="0.7" />
            </g>
            {/* Body */}
            <ellipse cx="20" cy="19" rx="1.6" ry="7" fill="#3a1e18" />
          </svg>
        </div>
      ))}
    </div>
  );
};
