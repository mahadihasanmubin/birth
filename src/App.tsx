import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { BookOpen, Music2, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { BIRTHDAY_DETAILS, getBirthdayMilestone } from './data/birthday';
import { LetterModal } from './components/LetterModal';
import { SurpriseModal } from './components/SurpriseModal';
import { CuteButterflies } from './components/CuteButterflies';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { birthdayAudio } from './utils/audioFoley';

/* Register pen-stroke plugin once for the hand-drawn gold underline */
let drawnPluginRegistered = false;
function ensureDrawnPlugin() {
  if (drawnPluginRegistered) return;
  drawnPluginRegistered = true;
  gsap.registerPlugin({
    name: 'drawn',
    init(target: SVGPathElement, value: number) {
      const len = target.getTotalLength();
      target.style.strokeDasharray = String(len);
      (this as unknown as { target: SVGPathElement; len: number; value: number }).target = target;
      (this as unknown as { target: SVGPathElement; len: number; value: number }).len = len;
      (this as unknown as { target: SVGPathElement; len: number; value: number }).value = value;
    },
    render(ratio: number, data: { target: SVGPathElement; len: number; value: number }) {
      data.target.style.strokeDashoffset = String(data.len * (1 - data.value * ratio));
    },
  });
}

/* Math helpers */
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

const BLOSSOM = [
  { c0: '#ffe8d1', c1: '#eb6d2f' }, // vibrant marigold orange
  { c0: '#ffd8cc', c1: '#d44728' }, // warm vermilion floral
  { c0: '#ffd6dd', c1: '#b8253c' }, // deep crimson sari rose
  { c0: '#fff6dd', c1: '#eab242' }, // antique temple gold
  { c0: '#fff8ea', c1: '#e6c592' }, // sunlit ivory jasmine
  { c0: '#cfe8e6', c1: '#1d7a7f' }, // subtle peacock teal leaf bloom
];

const TREE_TIMELINE = {
  trunkStart: 0.1,
  branchSpan: 1.8,
  bloomT0: 1.25,
  bloomSpan: 2.0,
  petalT0: 2.45,
  noteStart: 0.45,
  done: 4.5,
};

const SPRITE_SIZE = 168;
const REST_NOCK = 96;

function drawHeartPath(c: CanvasRenderingContext2D, x: number, top: number, w: number, h: number) {
  c.beginPath();
  c.moveTo(x, top + h * 0.28);
  c.bezierCurveTo(x, top, x - w * 0.5, top, x - w * 0.5, top + h * 0.28);
  c.bezierCurveTo(x - w * 0.5, top + h * 0.6, x - w * 0.16, top + h * 0.8, x, top + h);
  c.bezierCurveTo(x + w * 0.16, top + h * 0.8, x + w * 0.5, top + h * 0.6, x + w * 0.5, top + h * 0.28);
  c.bezierCurveTo(x + w * 0.5, top, x, top, x, top + h * 0.28);
  c.closePath();
}

function makeBlossom({ c0, c1 }: { c0: string; c1: string }, soft: boolean): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = SPRITE_SIZE;
  const c = cv.getContext('2d')!;
  const w = SPRITE_SIZE * 0.62;
  const h = SPRITE_SIZE * 0.58;
  const x = SPRITE_SIZE / 2;
  const top = SPRITE_SIZE * 0.17;

  c.save();
  c.shadowColor = 'rgba(110, 32, 22, 0.30)';
  c.shadowBlur = SPRITE_SIZE * 0.085;
  c.shadowOffsetY = SPRITE_SIZE * 0.05;
  c.fillStyle = c1;
  drawHeartPath(c, x, top, w, h);
  c.fill();
  c.restore();

  const g = c.createRadialGradient(x - w * 0.2, top + h * 0.2, h * 0.04, x, top + h * 0.42, h * 0.92);
  g.addColorStop(0, c0);
  g.addColorStop(0.55, c1);
  g.addColorStop(1, shade(c1, -26));
  drawHeartPath(c, x, top, w, h);
  c.fillStyle = g;
  c.fill();

  c.save();
  drawHeartPath(c, x, top, w, h);
  c.clip();
  const g2 = c.createLinearGradient(0, top, 0, top + h);
  g2.addColorStop(0, 'rgba(255,255,255,0)');
  g2.addColorStop(0.65, 'rgba(72,28,16,0)');
  g2.addColorStop(1, 'rgba(72,28,16,0.24)');
  c.fillStyle = g2;
  c.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  c.globalAlpha = 0.55;
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(x - w * 0.15, top + h * 0.24, w * 0.17, h * 0.11, -0.5, 0, Math.PI * 2);
  c.fill();
  c.restore();

  if (!soft) return cv;

  const cv2 = document.createElement('canvas');
  cv2.width = cv2.height = SPRITE_SIZE;
  const c2 = cv2.getContext('2d')!;
  c2.filter = 'blur(2.6px)';
  c2.drawImage(cv, 0, 0);
  c2.filter = 'none';
  c2.globalCompositeOperation = 'source-atop';
  c2.globalAlpha = 0.42;
  c2.fillStyle = '#fff3ea';
  c2.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return cv2;
}

function makeBokeh(rgb: string): HTMLCanvasElement {
  const S = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, `rgba(${rgb},0.9)`);
  g.addColorStop(0.45, `rgba(${rgb},0.22)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  return cv;
}

function makeSparkle(): HTMLCanvasElement {
  const S = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  const m = S / 2;
  const g = c.createRadialGradient(m, m, 0, m, m, m);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.25, 'rgba(255,236,200,0.5)');
  g.addColorStop(1, 'rgba(255,236,200,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(m, m, m, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.translate(m, m);
  for (let k = 0; k < 2; k++) {
    c.beginPath();
    c.moveTo(0, -m);
    c.quadraticCurveTo(0, 0, m, 0);
    c.quadraticCurveTo(0, 0, 0, m);
    c.quadraticCurveTo(0, 0, -m, 0);
    c.quadraticCurveTo(0, 0, 0, -m);
    c.fill();
    c.rotate(Math.PI / 4);
    c.scale(0.5, 0.5);
  }
  return cv;
}

function miniHeartSVG(fill: string): string {
  return `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 20C5.5 15 1.5 11.4 1.5 6.9 1.5 3.6 4 1.5 7 1.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3 0 5.5 2.1 5.5 5.4C23.5 11.4 19.5 15 12 20Z" fill="${fill}"/></svg>`;
}

interface Branch {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  w0: number;
  w1: number;
  t0: number;
  dur: number;
  depth: number;
  grad: CanvasGradient;
}

interface CanopyHeart {
  x: number;
  y: number;
  idx: number;
  soft: boolean;
  box: number;
  rot: number;
  sway: number;
  t0: number;
}

interface Petal {
  x: number;
  y: number;
  vy: number;
  vx: number;
  sway: number;
  phase: number;
  box: number;
  idx: number;
  rot: number;
  vrot: number;
  age: number;
  land: number;
}

interface RestedPetal {
  x: number;
  y: number;
  box: number;
  idx: number;
  rot: number;
  a: number;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
  sprite: HTMLCanvasElement;
}

interface Floater {
  x: number;
  y: number;
  depth: number;
  idx: number;
  box: number;
  vy: number;
  sway: number;
  phase: number;
  rot: number;
  vrot: number;
  baseA: number;
  soft: boolean;
}

interface Twinkle {
  x: number;
  y: number;
  size: number;
  age: number;
  life: number;
  rot: number;
}

const LINE_1 = 'Happy'.split('');
const LINE_2 = 'Birthday'.split('');

export default function App() {
  const milestone = useMemo(() => getBirthdayMilestone(), []);

  const [letterOpen, setLetterOpen] = useState(false);
  const [puzzlesOpen, setPuzzlesOpen] = useState(false);
  const [letterUnlocked, setLetterUnlocked] = useState(false);
  const [treeActive, setTreeActive] = useState(false);
  const [replayReady, setReplayReady] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [tapParticles, setTapParticles] = useState<
    Array<{ id: number; x: number; y: number; symbol: string; tx: string; ty: string; tr: string; color: string }>
  >([]);
  const tapIdRef = useRef(0);

  // Automatically start background music on the very first interaction
  useEffect(() => {
    const startAudio = () => {
      setHasInteracted(true);
      birthdayAudio.unlockAndStart();
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('pointerdown', startAudio, { once: true });
    window.addEventListener('keydown', startAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
  }, []);

  const handleAllPuzzlesComplete = useCallback(() => {
    setLetterUnlocked(true);
  }, []);

  const handleSceneTap = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!treeActive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const symbols = ['❀', '♥', '✦', '✿', '❋'];
      const colors = ['#eb6d2f', '#b8253c', '#0f565b', '#eab242', '#d44728'];
      const batch = Array.from({ length: 8 }, (_, idx) => {
        const ang = (Math.PI * 2 * idx) / 8 + (Math.random() - 0.5) * 0.45;
        const dist = 36 + Math.random() * 58;
        tapIdRef.current += 1;
        return {
          id: tapIdRef.current,
          x,
          y,
          symbol: symbols[idx % symbols.length],
          color: colors[idx % colors.length],
          tx: `${Math.round(Math.cos(ang) * dist)}px`,
          ty: `${Math.round(Math.sin(ang) * dist - 14)}px`,
          tr: `${Math.round((Math.random() - 0.5) * 140)}deg`,
        };
      });
      birthdayAudio.playPop();
      setTapParticles((prev) => [...prev.slice(-24), ...batch]);
      const batchIds = new Set(batch.map((b) => b.id));
      window.setTimeout(() => {
        setTapParticles((prev) => prev.filter((p) => !batchIds.has(p.id)));
      }, 950);
    },
    [treeActive]
  );

  const toggleSound = useCallback(() => {
    const enabled = birthdayAudio.toggle();
    setSoundOn(enabled);
  }, []);

  // DOM refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroHeaderRef = useRef<HTMLDivElement>(null);
  const heroFooterRef = useRef<HTMLDivElement>(null);
  const motesRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const targetHeartRef = useRef<HTMLSpanElement>(null);
  const heartGlowRef = useRef<HTMLSpanElement>(null);
  const aimRef = useRef<HTMLDivElement>(null);
  const archeryRef = useRef<HTMLDivElement>(null);
  const bowRef = useRef<SVGSVGElement>(null);
  const arrowRef = useRef<SVGSVGElement>(null);
  const strLRef = useRef<SVGLineElement>(null);
  const strRRef = useRef<SVGLineElement>(null);
  const servingRef = useRef<SVGCircleElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);

  const floodRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const fgridRef = useRef<HTMLDivElement>(null);
  const kEyebrowRef = useRef<HTMLParagraphElement>(null);
  const kSubRef = useRef<HTMLParagraphElement>(null);
  const barTopRef = useRef<HTMLDivElement>(null);
  const barBotRef = useRef<HTMLDivElement>(null);
  const ulinePathRef = useRef<SVGPathElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const wishRef = useRef<HTMLDivElement>(null);

  const line1Refs = useRef<Array<HTMLSpanElement | null>>([]);
  const line2Refs = useRef<Array<HTMLSpanElement | null>>([]);

  // Controller handle so buttons outside useEffect can call reset / jumpToTree
  const controlsRef = useRef<{
    resetAll: () => void;
    jumpToTree: () => void;
  } | null>(null);

  useEffect(() => {
    ensureDrawnPlugin();

    const canvas = canvasRef.current;
    const hero = heroRef.current;
    const heroHeader = heroHeaderRef.current;
    const heroFooter = heroFooterRef.current;
    const motes = motesRef.current;
    const target = targetRef.current;
    const targetHeart = targetHeartRef.current;
    const heartGlow = heartGlowRef.current;
    const aim = aimRef.current;
    const archery = archeryRef.current;
    const bow = bowRef.current;
    const arrow = arrowRef.current;
    const strL = strLRef.current;
    const strR = strRRef.current;
    const serving = servingRef.current;
    const tip = tipRef.current;
    const flood = floodRef.current;
    const field = fieldRef.current;
    const camera = cameraRef.current;
    const fgrid = fgridRef.current;
    const kEyebrow = kEyebrowRef.current;
    const kSub = kSubRef.current;
    const barTop = barTopRef.current;
    const barBot = barBotRef.current;
    const uline = ulinePathRef.current;
    const bloom = bloomRef.current;
    const wishEl = wishRef.current;

    if (
      !canvas ||
      !hero ||
      !heroHeader ||
      !heroFooter ||
      !motes ||
      !target ||
      !targetHeart ||
      !heartGlow ||
      !aim ||
      !archery ||
      !bow ||
      !arrow ||
      !strL ||
      !strR ||
      !serving ||
      !tip ||
      !flood ||
      !field ||
      !camera ||
      !fgrid ||
      !kEyebrow ||
      !kSub ||
      !barTop ||
      !barBot ||
      !uline ||
      !bloom ||
      !wishEl
    ) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const line1Chars = line1Refs.current.filter((el): el is HTMLSpanElement => el !== null);
    const line2Chars = line2Refs.current.filter((el): el is HTMLSpanElement => el !== null);
    const kChars = [...line1Chars, ...line2Chars];

    let SPR: { crisp: HTMLCanvasElement[]; soft: HTMLCanvasElement[] } = { crisp: [], soft: [] };
    let BOKEH: HTMLCanvasElement[] = [];
    let SPARKLE: HTMLCanvasElement | null = null;

    const buildSprites = () => {
      SPR = {
        crisp: BLOSSOM.map((b) => makeBlossom(b, false)),
        soft: BLOSSOM.map((b) => makeBlossom(b, true)),
      };
      BOKEH = [makeBokeh('255,224,188'), makeBokeh('255,196,214'), makeBokeh('255,238,210')];
      SPARKLE = makeSparkle();
    };

    const drawSprite = (
      sprite: HTMLCanvasElement,
      x: number,
      y: number,
      size: number,
      rot: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      if (rot) ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, -size * 0.5, -size * 0.47, size, size);
      ctx.restore();
    };

    let heartPoly: Array<[number, number]> = [];
    const buildHeartPoly = () => {
      const raw: Array<[number, number]> = [];
      let minX = 1e9;
      let maxX = -1e9;
      let minY = 1e9;
      let maxY = -1e9;
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y =
          13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        raw.push([x, y]);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const hw = (maxX - minX) / 2;
      const hh = (maxY - minY) / 2;
      heartPoly = raw.map(([x, y]) => [(x - midX) / hw, (y - midY) / hh]);
    };

    const pointInPoly = (x: number, y: number): boolean => {
      let inside = false;
      const p = heartPoly;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0];
        const yi = p[i][1];
        const xj = p[j][0];
        const yj = p[j][1];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          inside = !inside;
        }
      }
      return inside;
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let rx = 0;
    let ry = 0;
    let groundY = 0;

    let branches: Branch[] = [];
    let hearts: CanopyHeart[] = [];
    let petals: Petal[] = [];
    let rested: RestedPetal[] = [];
    let orbs: BokehOrb[] = [];
    let floaters: Floater[] = [];
    let twinkles: Twinkle[] = [];
    let bgGrad: CanvasGradient | null = null;
    let glowGrad: CanvasGradient | null = null;
    let groundGrad: CanvasGradient | null = null;

    const quad = (b: Branch, t: number) => {
      const m = 1 - t;
      const a = m * m;
      const k = 2 * m * t;
      const d = t * t;
      return { x: a * b.x1 + k * b.cx + d * b.x2, y: a * b.y1 + k * b.cy + d * b.y2 };
    };

    const barkGrad = (x1: number, y1: number, x2: number, y2: number, depth: number) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `hsl(20 34% ${22 + depth * 3}%)`);
      g.addColorStop(1, `hsl(18 30% ${34 + depth * 5}%)`);
      return g;
    };

    const buildScene = () => {
      branches = [];
      hearts = [];
      petals = [];
      rested = [];
      twinkles = [];
      orbs = [];
      floaters = [];
      buildHeartPoly();

      const wide = W / Math.max(1, H) > 1.05;
      cx = W * (wide ? 0.61 : 0.5);
      cy = H * (wide ? 0.39 : 0.31);
      ry = Math.min(H * (wide ? 0.33 : 0.25), W * 0.34);
      rx = ry * 1.16;
      groundY = H * 0.93;

      bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#fffaf0');
      bgGrad.addColorStop(0.45, '#f9ebd2');
      bgGrad.addColorStop(0.78, '#f0d2a8');
      bgGrad.addColorStop(1, '#dce0d2');

      glowGrad = ctx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, ry * 1.55);
      glowGrad.addColorStop(0, 'rgba(248, 206, 128, 0.58)');
      glowGrad.addColorStop(0.5, 'rgba(235, 134, 68, 0.18)');
      glowGrad.addColorStop(1, 'rgba(235, 134, 68, 0)');

      groundGrad = ctx.createRadialGradient(cx, H * 1.02, ry * 0.2, cx, H * 1.02, ry * 1.6);
      groundGrad.addColorStop(0, 'rgba(15, 108, 112, 0.22)');
      groundGrad.addColorStop(1, 'rgba(15, 108, 112, 0)');

      for (let i = 0; i < 11; i++) {
        orbs.push({
          x: rand(0, W),
          y: rand(0, H),
          r: rand(W * 0.05, W * 0.17),
          vy: rand(-6, -16),
          drift: rand(-0.3, 0.3),
          phase: rand(0, Math.PI * 2),
          alpha: rand(0.05, 0.13),
          sprite: pick(BOKEH),
        });
      }

      const FN = wide ? 18 : 14;
      for (let i = 0; i < FN; i++) {
        const depth = Math.random();
        floaters.push({
          x: rand(0, W),
          y: rand(-H * 0.1, H * 1.1),
          depth,
          idx: (Math.random() * BLOSSOM.length) | 0,
          box: lerp(Math.min(W, H) * 0.025, Math.min(W, H) * 0.072, depth),
          vy: lerp(7, 20, depth),
          sway: rand(8, 22),
          phase: rand(0, Math.PI * 2),
          rot: rand(-0.4, 0.4),
          vrot: rand(-0.5, 0.5),
          baseA: lerp(0.16, 0.48, depth),
          soft: depth < 0.45,
        });
      }

      const baseX = cx;
      const baseY = H * 1.0;
      const trunkTopY = cy + ry * 0.62;
      const trunkW = Math.max(9, W * 0.022);
      const limbLen = ry * 0.6;
      const insidePx = (x: number, y: number, m = 0.9) =>
        pointInPoly((x - cx) / (rx * m), (cy - y) / (ry * m));

      const addBranch = (
        x: number,
        y: number,
        ang: number,
        len: number,
        w0: number,
        depth: number,
        t0: number
      ) => {
        let ex = x + Math.cos(ang) * len;
        let ey = y + Math.sin(ang) * len;
        let clipped = false;
        if (!insidePx(ex, ey)) {
          let lo = 0;
          let hi = 1;
          for (let k = 0; k < 12; k++) {
            const mid = (lo + hi) / 2;
            if (insidePx(x + Math.cos(ang) * len * mid, y + Math.sin(ang) * len * mid)) {
              lo = mid;
            } else {
              hi = mid;
            }
          }
          ex = x + Math.cos(ang) * len * lo;
          ey = y + Math.sin(ang) * len * lo;
          clipped = true;
        }
        const mx = (x + ex) / 2;
        const my = (y + ey) / 2;
        const perp = ang + Math.PI / 2;
        const bend = rand(-1, 1) * len * 0.12;
        const w1 = w0 * 0.66;
        branches.push({
          x1: x,
          y1: y,
          cx: mx + Math.cos(perp) * bend,
          cy: my + Math.sin(perp) * bend,
          x2: ex,
          y2: ey,
          w0,
          w1,
          t0,
          dur: Math.max(0.14, 0.32 - depth * 0.03),
          depth,
          grad: barkGrad(x, y, ex, ey, depth),
        });
        return { ex, ey, w1, clipped };
      };

      const grow = (
        x: number,
        y: number,
        ang: number,
        len: number,
        w: number,
        depth: number,
        t0: number
      ) => {
        const r = addBranch(x, y, ang, len, w, depth, t0);
        if (r.clipped || depth >= 6 || len < ry * 0.06) return;
        const childT0 = t0 + (0.32 - depth * 0.03) * 0.6;
        const n = Math.random() < 0.55 ? 2 : 3;
        for (let i = 0; i < n; i++) {
          const spread = 0.6 * (i - (n - 1) / 2) + rand(-0.22, 0.22);
          const lift = -0.06 + rand(-0.05, 0.05);
          grow(r.ex, r.ey, ang + spread + lift, len * rand(0.74, 0.84), r.w1, depth + 1, childT0 + i * 0.03);
        }
      };

      addBranch(baseX, baseY, -Math.PI / 2, baseY - trunkTopY, trunkW, 0, TREE_TIMELINE.trunkStart);
      branches[0].dur = 0.55;
      const limbT0 = TREE_TIMELINE.trunkStart + 0.36;
      const L = 3;
      for (let i = 0; i < L; i++) {
        const ang = -Math.PI / 2 + 0.62 * (i - (L - 1) / 2) + rand(-0.12, 0.12);
        grow(baseX, trunkTopY, ang, limbLen, trunkW * 0.7, 1, limbT0 + i * 0.05);
      }

      const maxT0 = branches.reduce((m, b) => Math.max(m, b.t0 + b.dur), 0);
      const sc =
        (TREE_TIMELINE.branchSpan - TREE_TIMELINE.trunkStart) /
        Math.max(0.01, maxT0 - TREE_TIMELINE.trunkStart);
      for (const b of branches) {
        b.t0 = TREE_TIMELINE.trunkStart + (b.t0 - TREE_TIMELINE.trunkStart) * sc;
      }

      const COUNT = Math.round(clamp((rx * ry) / 56, 240, 440));
      const baseBox = clamp(Math.min(W, H) * 0.115, 28, 74);
      let guard = 0;
      while (hearts.length < COUNT && guard < COUNT * 50) {
        guard++;
        const u = rand(-1.06, 1.06);
        const v = rand(-1.06, 1.06);
        if (!pointInPoly(u, v)) continue;
        const x = cx + u * rx;
        const y = cy - v * ry;
        const d = clamp01(Math.hypot(u, v + 1) / 2.4);
        const t0 =
          TREE_TIMELINE.bloomT0 +
          d * (TREE_TIMELINE.bloomSpan * 0.82) +
          rand(0, TREE_TIMELINE.bloomSpan * 0.18);
        const soft = Math.random() < 0.42;
        hearts.push({
          x,
          y,
          idx: (Math.random() * BLOSSOM.length) | 0,
          soft,
          box: baseBox * (soft ? rand(0.6, 0.85) : rand(0.78, 1.12)),
          rot: rand(-0.55, 0.55),
          sway: rand(0, Math.PI * 2),
          t0,
        });
      }
      hearts.sort((a, b) => (a.soft === b.soft ? a.y - b.y : a.soft ? -1 : 1));
    };

    const drawBackground = () => {
      if (!bgGrad || !groundGrad) return;
      ctx.globalAlpha = 1;
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    };

    const drawGodRays = (t: number, intensity: number) => {
      if (intensity <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ox = cx;
      const oy = cy - ry * 0.35;
      const R = Math.hypot(W, H) * 1.1;
      const rays = 9;
      const sweep = Math.sin(t * 0.07) * 0.18;
      for (let i = 0; i < rays; i++) {
        const a = -Math.PI / 2 + sweep + (i - (rays - 1) / 2) * 0.2;
        const hw = 0.035 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.7));
        const a1 = a - hw;
        const a2 = a + hw;
        const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * R, oy + Math.sin(a) * R);
        g.addColorStop(0, `rgba(255,232,190,${0.1 * intensity})`);
        g.addColorStop(0.5, `rgba(255,214,170,${0.05 * intensity})`);
        g.addColorStop(1, 'rgba(255,214,170,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(a1) * R, oy + Math.sin(a1) * R);
        ctx.lineTo(ox + Math.cos(a2) * R, oy + Math.sin(a2) * R);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGlow = (t: number) => {
      if (!glowGrad) return;
      const gi = clamp01((t - TREE_TIMELINE.bloomT0) / (TREE_TIMELINE.bloomSpan * 0.9));
      if (gi <= 0) return;
      ctx.save();
      ctx.globalAlpha = gi;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    };

    const drawBokeh = (t: number, dt: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const o of orbs) {
        o.y += o.vy * dt;
        o.x += Math.sin(t * 0.3 + o.phase) * o.drift;
        if (o.y < -o.r) {
          o.y = H + o.r;
          o.x = rand(0, W);
        }
        ctx.globalAlpha = o.alpha;
        ctx.drawImage(o.sprite, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
      }
      ctx.restore();
    };

    const drawFloaters = (t: number, dt: number, front: boolean) => {
      const appear = clamp01((t - 0.2) / 1.4);
      if (appear <= 0) return;
      for (const f of floaters) {
        if ((f.depth >= 0.6) !== front) continue;
        f.y -= f.vy * dt;
        f.x += Math.sin(t * 0.5 + f.phase) * f.sway * dt;
        f.rot += f.vrot * dt;
        if (f.y < -f.box) {
          f.y = H + f.box;
          f.x = rand(0, W);
        }
        drawSprite((f.soft ? SPR.soft : SPR.crisp)[f.idx], f.x, f.y, f.box, f.rot, f.baseA * appear);
      }
    };

    const drawBranches = (t: number) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const b of branches) {
        const f = clamp01((t - b.t0) / b.dur);
        if (f <= 0) continue;
        const e = easeOutCubic(f);
        ctx.strokeStyle = b.grad;
        const steps = 12;
        const last = Math.max(1, Math.ceil(steps * e));
        let prev = quad(b, 0);
        for (let i = 1; i <= last; i++) {
          const tt = Math.min(e, i / steps);
          const p = quad(b, tt);
          ctx.lineWidth = lerp(b.w0, b.w1, tt);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          prev = p;
        }
      }
    };

    const drawHearts = (t: number) => {
      const breathe = 1 + Math.sin(t * 0.8) * 0.012;
      for (const h of hearts) {
        const p = clamp01((t - h.t0) / 0.6);
        if (p <= 0) continue;
        const scale = Math.max(0, easeOutBack(p));
        let alpha = clamp01(p * 1.7);
        if (h.soft) alpha *= 0.8;
        const settled = clamp01((t - h.t0 - 0.6) / 0.7);
        const sway = settled * Math.sin(t * 1.5 + h.sway) * (h.box * 0.05);
        const rise = (1 - easeOutCubic(p)) * h.box * 0.45;
        const hx = cx + (h.x - cx) * breathe + sway;
        const hy = cy + (h.y - cy) * breathe - rise;
        drawSprite((h.soft ? SPR.soft : SPR.crisp)[h.idx], hx, hy, h.box * scale, h.rot + sway * 0.012, alpha);
      }
    };

    const updateTwinkles = (t: number, dt: number) => {
      if (!SPARKLE) return;
      const active = t > TREE_TIMELINE.bloomT0 + TREE_TIMELINE.bloomSpan * 0.45;
      if (active && twinkles.length < 9 && Math.random() < 0.5) {
        const h = hearts[(Math.random() * hearts.length) | 0];
        if (h) {
          twinkles.push({
            x: h.x,
            y: h.y,
            size: rand(0.6, 1.3) * (Math.min(W, H) * 0.05),
            age: 0,
            life: rand(0.7, 1.2),
            rot: rand(0, Math.PI * 2),
          });
        }
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = twinkles.length - 1; i >= 0; i--) {
        const s = twinkles[i];
        s.age += dt;
        const k = s.age / s.life;
        if (k >= 1) {
          twinkles.splice(i, 1);
          continue;
        }
        const a = Math.sin(k * Math.PI);
        drawSprite(SPARKLE, s.x, s.y, s.size * (0.6 + 0.4 * a), s.rot + k * 1.2, a);
      }
      ctx.restore();
    };

    const spawnPetal = () => {
      const h = hearts[(Math.random() * hearts.length) | 0];
      if (!h) return;
      petals.push({
        x: h.x + rand(-8, 8),
        y: h.y + rand(-8, 8),
        vy: rand(14, 30),
        vx: rand(-8, 8),
        sway: rand(0.6, 1.4),
        phase: rand(0, Math.PI * 2),
        box: h.box * rand(0.34, 0.6),
        idx: h.idx,
        rot: rand(0, Math.PI * 2),
        vrot: rand(-1.4, 1.4),
        age: 0,
        land: groundY + rand(-6, H * 0.05),
      });
    };

    const drawPetals = (t: number, dt: number) => {
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.age += dt;
        p.vy += 8 * dt;
        p.x += (p.vx + Math.sin(t * p.sway + p.phase) * 16) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y >= p.land) {
          rested.push({
            x: clamp(p.x, 6, W - 6),
            y: p.land,
            box: p.box,
            idx: p.idx,
            rot: p.rot,
            a: rand(0.7, 0.95),
          });
          if (rested.length > 90) rested.shift();
          petals.splice(i, 1);
          continue;
        }
        const a = p.age < 0.3 ? p.age / 0.3 : 1;
        drawSprite(SPR.crisp[p.idx], p.x, p.y, p.box, p.rot, a);
      }
    };

    const drawRested = () => {
      for (const r of rested) {
        drawSprite(SPR.crisp[r.idx], r.x, r.y, r.box, r.rot, r.a);
      }
    };

    const showWish = (on: boolean) => {
      wishEl.classList.toggle('is-in', on);
    };

    let treeStartT = 0;
    let treeLastT = 0;
    let treeRAF = 0;
    let lastPetal = 0;
    let replayArmed = false;

    const treeFrame = (now: number) => {
      if (!treeStartT) {
        treeStartT = now;
        treeLastT = now;
      }
      const t = (now - treeStartT) / 1000;
      const dt = Math.min(0.05, (now - treeLastT) / 1000);
      treeLastT = now;

      const rays = clamp01((t - TREE_TIMELINE.bloomT0) / TREE_TIMELINE.bloomSpan);

      drawBackground();
      drawGodRays(t, rays);
      drawGlow(t);
      drawBokeh(t, dt);
      drawFloaters(t, dt, false);
      drawBranches(t);
      drawHearts(t);
      updateTwinkles(t, dt);
      if (t > TREE_TIMELINE.petalT0 && now - lastPetal > 150) {
        spawnPetal();
        spawnPetal();
        lastPetal = now;
      }
      drawPetals(t, dt);
      drawRested();
      drawFloaters(t, dt, true);

      showWish(t >= TREE_TIMELINE.noteStart);

      if (!replayArmed && t >= TREE_TIMELINE.done) {
        replayArmed = true;
        setReplayReady(true);
      }

      treeRAF = requestAnimationFrame(treeFrame);
    };

    const treeStart = () => {
      treeStartT = 0;
      treeLastT = 0;
      lastPetal = 0;
      replayArmed = false;
      buildScene();
      setTreeActive(true);
      birthdayAudio.playBloomMelody();
      if (!treeRAF) treeRAF = requestAnimationFrame(treeFrame);
    };

    const treeStop = () => {
      if (treeRAF) {
        cancelAnimationFrame(treeRAF);
        treeRAF = 0;
      }
      setTreeActive(false);
      birthdayAudio.stopMelody();
      ctx.clearRect(0, 0, W, H);
    };

    const drawFinal = () => {
      buildScene();
      drawBackground();
      drawGodRays(0, 1);
      drawGlow(TREE_TIMELINE.done);
      drawBokeh(0, 0);
      drawFloaters(99, 0, false);
      drawBranches(99);
      drawHearts(99);
      for (let i = 0; i < 40; i++) {
        const h = hearts[(Math.random() * hearts.length) | 0];
        if (h) {
          rested.push({
            x: clamp(h.x + rand(-W * 0.3, W * 0.3), 6, W - 6),
            y: groundY + rand(-6, H * 0.05),
            box: h.box * 0.5,
            idx: h.idx,
            rot: rand(0, Math.PI * 2),
            a: 0.85,
          });
        }
      }
      drawRested();
      drawFloaters(99, 0, true);
      showWish(true);
      setTreeActive(true);
      setReplayReady(true);
    };

    // Motes behind Act 1
    const buildMotes = () => {
      motes.innerHTML = '';
      for (let i = 0; i < 12; i++) {
        const m = document.createElement('span');
        m.className = 'bday-mote';
        const s = rand(4, 12);
        m.style.width = m.style.height = `${s}px`;
        m.style.left = `${rand(4, 96)}%`;
        m.style.top = `${rand(10, 96)}%`;
        motes.appendChild(m);
        gsap.set(m, { opacity: rand(0.25, 0.7) });
        gsap.to(m, {
          y: -rand(40, 140),
          x: rand(-30, 30),
          duration: rand(7, 14),
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: -rand(0, 8),
        });
        gsap.to(m, {
          opacity: rand(0.1, 0.5),
          duration: rand(2.5, 5),
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    };

    // Bow geometry
    let svgScale = 1;
    let arrowBaseX = 0;
    let arrowBaseY = 0;
    let maxDraw = 120;
    let curDraw = 0;
    let pullUX = 0;
    let pullUY = 1;
    const nockProxy = { val: REST_NOCK };

    const applyNock = () => {
      const y = String(nockProxy.val);
      strL.setAttribute('y2', y);
      strR.setAttribute('y2', y);
      serving.setAttribute('cy', y);
    };

    const refreshRig = () => {
      const gripX = W * 0.24;
      const gripY = H * 0.72;
      const heartX = W * 0.5;
      const heartY = H * 0.34;
      const aimRad = Math.atan2(heartX - gripX, gripY - heartY);
      pullUX = -Math.sin(aimRad);
      pullUY = Math.cos(aimRad);

      nockProxy.val = REST_NOCK;
      applyNock();
      gsap.set(archery, { rotation: 0, scale: 1, x: 0, y: 0 });
      archery.style.left = '0px';
      archery.style.top = '0px';
      gsap.set(arrow, { x: 0, y: 0 });
      const aR = archery.getBoundingClientRect();
      const bR = bow.getBoundingClientRect();
      const sR = serving.getBoundingClientRect();
      const rR = arrow.getBoundingClientRect();
      svgScale = bR.width / 460;
      const gripLX = bR.left - aR.left + 0.5 * bR.width;
      const gripLY = bR.top - aR.top + (240 / 300) * bR.height;
      const nockLX = sR.left - aR.left + 0.5 * sR.width;
      const nockLY = sR.top - aR.top + 0.5 * sR.height;
      arrowBaseX = nockLX - (rR.left - aR.left + 0.5 * rR.width);
      arrowBaseY = nockLY - (rR.top - aR.top + (205 / 220) * rR.height);

      archery.style.left = `${gripX - gripLX}px`;
      archery.style.top = `${gripY - gripLY}px`;
      gsap.set(archery, {
        transformOrigin: `${gripLX}px ${gripLY}px`,
        rotation: (aimRad * 180) / Math.PI,
      });
      gsap.set(arrow, { x: arrowBaseX, y: arrowBaseY });
      maxDraw = Math.min(bR.height * 0.72, H * 0.16, 132);
      curDraw = 0;
    };

    const setDraw = (d: number) => {
      curDraw = clamp(d, 0, maxDraw);
      gsap.set(arrow, { x: arrowBaseX, y: arrowBaseY + curDraw });
      nockProxy.val = REST_NOCK + curDraw / svgScale;
      applyNock();
      gsap.set(aim, { opacity: 0.6 * (curDraw / maxDraw) });
    };

    let beatTL: gsap.core.Timeline | null = null;
    const startBeat = () => {
      gsap.set(targetHeart, { scale: 1 });
      gsap.set(heartGlow, { scale: 1, opacity: 0.7 });
      beatTL = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
      beatTL
        .to(targetHeart, { scale: 1.07, duration: 0.13, ease: 'power2.out' }, 0)
        .to(heartGlow, { scale: 1.15, opacity: 0.9, duration: 0.13, ease: 'power2.out' }, 0)
        .to(targetHeart, { scale: 1.0, duration: 0.2, ease: 'power2.in' }, 0.13)
        .to(targetHeart, { scale: 1.05, duration: 0.12, ease: 'power2.out' }, 0.3)
        .to(targetHeart, { scale: 1.0, duration: 0.5, ease: 'power2.inOut' }, 0.42)
        .to(heartGlow, { scale: 1.0, opacity: 0.7, duration: 0.7, ease: 'power2.inOut' }, 0.3);
    };
    const stopBeat = () => {
      if (beatTL) {
        beatTL.kill();
        beatTL = null;
      }
      gsap.set(targetHeart, { scale: 1 });
    };

    const burstHearts = () => {
      const r = target.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      const ox = r.left - hr.left + r.width / 2;
      const oy = r.top - hr.top + r.height * 0.42;
      const cols = ['#eb6d2f', '#eab242', '#b8253c', '#1b7e82', '#d44728'];
      const frag = document.createDocumentFragment();
      const nodes: Array<{ el: HTMLSpanElement; heart: boolean }> = [];
      for (let i = 0; i < 14; i++) {
        const isHeart = i < 9;
        const el = document.createElement('span');
        const s = isHeart ? rand(12, 22) : rand(4, 8);
        el.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;pointer-events:none;z-index:4;`;
        if (isHeart) el.innerHTML = miniHeartSVG(pick(cols));
        else {
          el.style.borderRadius = '50%';
          el.style.background = 'radial-gradient(circle,#fff,rgba(255,210,150,0) 70%)';
        }
        frag.appendChild(el);
        nodes.push({ el, heart: isHeart });
      }
      hero.appendChild(frag);
      nodes.forEach(({ el, heart }) => {
        const ang = rand(-Math.PI, 0);
        const dist = rand(heart ? 70 : 40, heart ? 190 : 120);
        gsap.to(el, {
          x: Math.cos(ang) * dist,
          y: Math.sin(ang) * dist - rand(10, 50),
          rotation: rand(-120, 120),
          scale: heart ? rand(0.7, 1.2) : rand(0.4, 1),
          duration: rand(0.7, 1.15),
          ease: 'power2.out',
        });
        gsap.to(el, {
          opacity: 0,
          duration: 0.5,
          delay: rand(0.35, 0.6),
          ease: 'power1.in',
          onComplete: () => el.remove(),
        });
      });
    };

    const shotGeom = () => {
      const tipR = tip.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const tipX = tipR.left + tipR.width / 2;
      const tipY = tipR.top + tipR.height / 2;
      const tcx = tRect.left + tRect.width / 2;
      const tcy = tRect.top + tRect.height / 2;
      const flightDist = Math.hypot(tcx - tipX, tcy - tipY);
      const fallPx = Math.min(H * 0.26, H - tcy - tRect.height * 0.4);
      const impactX = tcx;
      const impactY = tcy + fallPx;
      const distC = Math.hypot(Math.max(impactX, W - impactX), Math.max(impactY, H - impactY));
      const reach = Math.hypot(W / 2, H / 2);
      return {
        arrowStartY: arrowBaseY + curDraw,
        arrowFlyY: arrowBaseY + curDraw - flightDist,
        drawnNock: REST_NOCK + curDraw / svgScale,
        fallPx,
        fx: impactX - W / 2,
        fy: impactY - H / 2,
        floodScale: (distC * 1.12) / 70,
        bloomScale: (reach * 1.2) / 30,
      };
    };

    let filmTL: gsap.core.Timeline | null = null;
    const blobs = field.querySelectorAll('.bday-blob');

    const buildFilm = (m: ReturnType<typeof shotGeom>) => {
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.set(field, { autoAlpha: 0 });
          treeStart();
          gsap.to(bloom, { autoAlpha: 0, duration: 1.15, ease: 'power2.out' });
        },
      });

      tl.set(target, { y: 0, x: 0, scaleX: 1, scaleY: 1, opacity: 1 })
        .set(arrow, { opacity: 1, x: arrowBaseX, y: m.arrowStartY, scaleY: 1 })
        .set([flood, bloom], { autoAlpha: 0, scale: 0.001, x: 0, y: 0 })
        .set(flood, { x: m.fx, y: m.fy })
        .set(field, { autoAlpha: 0 })
        .set(blobs, { opacity: 0 })
        .set(camera, { scale: 1, yPercent: 0 })
        .set(fgrid, { xPercent: 0, yPercent: 0 })
        .set(barTop, { yPercent: -100 })
        .set(barBot, { yPercent: 100 })
        .set(kEyebrow, { opacity: 0, y: 12 })
        .set(kSub, { opacity: 0, y: 12 })
        .set(kChars, {
          transformPerspective: 620,
          transformOrigin: '50% 100%',
          yPercent: 135,
          rotationX: -82,
        })
        .set(uline, { drawn: 0 } as gsap.TweenVars);

      // Shot
      tl.fromTo(
        nockProxy,
        { val: m.drawnNock },
        { val: REST_NOCK, duration: 0.5, ease: 'elastic.out(1,0.34)', onUpdate: applyNock },
        0
      )
        .to(arrow, { y: m.arrowFlyY, duration: 0.26, ease: 'power2.in' }, 0)
        .to(arrow, { scaleY: 1.16, duration: 0.14, ease: 'power2.in' }, 0)
        .to(arrow, { scaleY: 1.0, duration: 0.1, ease: 'power1.out' }, 0.16)
        .to(aim, { opacity: 0, duration: 0.18 }, 0)
        .to([heroHeader, heroFooter], { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0);

      // Strike
      tl.call(() => birthdayAudio.playHeartHit(), [], 0.26)
        .add(burstHearts, 0.26)
        .to(target, { x: 7, y: -9, duration: 0.06, ease: 'power2.out' }, 0.26)
        .to(target, { x: 0, y: 0, duration: 0.32, ease: 'power2.out' }, 0.32)
        .to(target, { scale: 1.14, duration: 0.06, ease: 'power2.out' }, 0.26)
        .to(target, { scale: 1.0, duration: 0.26, ease: 'power2.inOut' }, 0.32)
        .to(arrow, { rotation: '+=4', duration: 0.05, yoyo: true, repeat: 4, ease: 'sine.inOut' }, 0.27)
        .set(arrow, { rotation: 0 }, 0.52)
        .to(arrow, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.56);

      // Fall + Flood
      tl.to(target, { y: m.fallPx, scaleX: 0.84, scaleY: 1.3, duration: 0.34, ease: 'power1.in' }, 0.64)
        .to(target, { scaleX: 1.4, scaleY: 0.6, duration: 0.07, ease: 'power2.out' }, 0.98)
        .call(() => birthdayAudio.playFlood(), [], 1.0)
        .set(flood, { autoAlpha: 1 }, 1.0)
        .fromTo(flood, { scale: 0.02 }, { scale: m.floodScale, duration: 0.34, ease: 'power2.in' }, 1.0)
        .to(target, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 1.06);

      // Seam into rose kinetic field
      tl.set(field, { autoAlpha: 1 }, 1.32)
        .set(hero, { autoAlpha: 0 }, 1.33)
        .to(blobs, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.34)
        .set(flood, { autoAlpha: 0 }, 1.36);

      // Camera push
      tl.fromTo(camera, { scale: 1.0, yPercent: 0 }, { scale: 1.07, yPercent: -1.3, duration: 2.8, ease: 'none' }, 1.38)
        .fromTo(fgrid, { xPercent: 0, yPercent: 0 }, { xPercent: -1.5, yPercent: -1.0, duration: 2.8, ease: 'none' }, 1.38);

      // Cinema bars
      tl.to(barTop, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5)
        .to(barBot, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.5);

      // Kinetic headline
      tl.to(kEyebrow, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 1.54)
        .to(line1Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 1.68)
        .to(line2Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: 'power3.out', stagger: 0.033 }, 2.06)
        .to(uline, { drawn: 1, duration: 0.45, ease: 'power2.inOut' } as gsap.TweenVars, 2.54)
        .to(kSub, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 2.74);

      // Handoff bloom into dawn tree
      tl.to(barTop, { yPercent: -100, duration: 0.5, ease: 'power2.in' }, 3.55)
        .to(barBot, { yPercent: 100, duration: 0.5, ease: 'power2.in' }, 3.55)
        .set(bloom, { autoAlpha: 1 }, 3.65)
        .fromTo(bloom, { scale: 0.02 }, { scale: m.bloomScale, duration: 0.58, ease: 'power2.in' }, 3.65);

      return tl;
    };

    // Interaction state
    let played = false;
    let drawing = false;
    let movedDist = 0;
    let startPX = 0;
    let startPY = 0;
    let startDraw = 0;

    const fire = () => {
      if (played) return;
      played = true;
      drawing = false;
      stopBeat();
      birthdayAudio.playBowRelease();
      filmTL = buildFilm(shotGeom());
      filmTL.play(0);
    };

    const autoFire = () => {
      if (played) return;
      gsap.to(
        { d: curDraw },
        {
          d: maxDraw * 0.92,
          duration: 0.42,
          ease: 'power2.inOut',
          onUpdate() {
            setDraw((this.targets()[0] as { d: number }).d);
          },
          onComplete: () => {
            gsap.delayedCall(0.1, fire);
          },
        }
      );
    };

    const springBack = () => {
      gsap.to(
        { d: curDraw },
        {
          d: 0,
          duration: 0.55,
          ease: 'elastic.out(1,0.4)',
          onUpdate() {
            setDraw((this.targets()[0] as { d: number }).d);
          },
        }
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (played) return;
      drawing = true;
      movedDist = 0;
      try {
        archery.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
      startPX = e.clientX;
      startPY = e.clientY;
      startDraw = curDraw;
      e.preventDefault();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drawing) return;
      movedDist = Math.max(movedDist, Math.hypot(e.clientX - startPX, e.clientY - startPY));
      const proj = (e.clientX - startPX) * pullUX + (e.clientY - startPY) * pullUY;
      setDraw(startDraw + proj);
    };

    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      // Friendly tap-to-shoot fallback if the user simply clicks/taps the bow
      if (curDraw > maxDraw * 0.24) {
        fire();
      } else if (movedDist < 12) {
        autoFire();
      } else {
        springBack();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (played) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        autoFire();
      }
    };

    archery.addEventListener('pointerdown', onPointerDown);
    archery.addEventListener('pointermove', onPointerMove);
    archery.addEventListener('pointerup', endDraw);
    archery.addEventListener('pointercancel', endDraw);
    archery.addEventListener('keydown', onKeyDown);

    const enter = () => {
      gsap.set(hero, { autoAlpha: 1 });
      refreshRig();
      setDraw(0);
      gsap.set([heroHeader, heroFooter], { opacity: 0, y: 14 });
      gsap.set(target, { opacity: 0, y: 10, x: 0, scaleX: 0.9, scaleY: 0.9 });
      gsap.set(archery, { opacity: 0, scale: 0.85 });
      gsap.set(heartGlow, { opacity: 0, scale: 1 });
      gsap.set(arrow, { opacity: 1 });

      const tl = gsap.timeline({ onComplete: startBeat });
      tl.to(target, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: 'power3.out' }, 0.1)
        .to(heartGlow, { opacity: 0.7, duration: 0.8, ease: 'power2.out' }, 0.2)
        .to(archery, { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }, 0.28)
        .to(heroHeader, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.4)
        .to(heroFooter, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.65);
    };

    const resetAll = () => {
      treeStop();
      showWish(false);
      setReplayReady(false);
      if (filmTL) {
        filmTL.kill();
        filmTL = null;
      }
      gsap.set([flood, bloom], { autoAlpha: 0 });
      gsap.set(field, { autoAlpha: 0 });
      gsap.set(arrow, { opacity: 1, scaleY: 1 });
      played = false;
      enter();
    };

    const jumpToTree = () => {
      stopBeat();
      if (filmTL) {
        filmTL.kill();
        filmTL = null;
      }
      played = true;
      gsap.set([hero, field, flood, bloom], { autoAlpha: 0 });
      treeStart();
    };

    controlsRef.current = { resetAll, jumpToTree };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSprites();
      buildScene();
      if (reduceMotion) {
        drawFinal();
        return;
      }
      if (played && filmTL) {
        const at = filmTL.time();
        const active = filmTL.isActive();
        filmTL = buildFilm(shotGeom());
        filmTL.pause(at);
        if (active) filmTL.play(at);
      } else if (!played) {
        refreshRig();
        setDraw(0);
      }
    };

    let resizeRAF = 0;
    const onResize = () => {
      if (resizeRAF) return;
      resizeRAF = requestAnimationFrame(() => {
        resizeRAF = 0;
        resize();
      });
    };
    window.addEventListener('resize', onResize);

    resize();

    if (reduceMotion) {
      drawFinal();
    } else {
      buildMotes();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!played) {
            refreshRig();
            setDraw(0);
          }
        });
      }
      enter();
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (resizeRAF) cancelAnimationFrame(resizeRAF);
      archery.removeEventListener('pointerdown', onPointerDown);
      archery.removeEventListener('pointermove', onPointerMove);
      archery.removeEventListener('pointerup', endDraw);
      archery.removeEventListener('pointercancel', endDraw);
      archery.removeEventListener('keydown', onKeyDown);
      stopBeat();
      if (filmTL) filmTL.kill();
      treeStop();
      controlsRef.current = null;
    };
  }, []);

  return (
    <main className="bday-scene">
      {/* Act 4 — Canvas blossom tree (click anywhere to bloom petals) */}
      <canvas
        ref={canvasRef}
        onClick={handleSceneTap}
        className={`bday-tree ${treeActive ? 'cursor-pointer' : ''}`}
        role="img"
        aria-label="A blossom tree grows and blooms into a heart made of petals for Taslima Sarkar Tithi"
      />

      {/* Cute drifting butterflies & golden fireflies over the blooming tree */}
      <CuteButterflies active={treeActive} />

      {/* Interactive click-to-bloom petals */}
      <div className="tap-burst-layer" aria-hidden="true">
        {tapParticles.map((p) => (
          <span
            key={p.id}
            className="tap-bloom-particle"
            style={
              {
                left: `${p.x}px`,
                top: `${p.y}px`,
                color: p.color,
                '--tx': p.tx,
                '--ty': p.ty,
                '--tr': p.tr,
              } as React.CSSProperties
            }
          >
            {p.symbol}
          </span>
        ))}
      </div>

      {/* Act 1 — The Invitation */}
      <section ref={heroRef} className="bday-hero" aria-label="Draw the bow to open Tithi's birthday film">
        <div className="bday-hero__bg" aria-hidden="true" />
        <div className="bday-hero__wash" aria-hidden="true" />
        <div ref={motesRef} className="bday-hero__motes" aria-hidden="true" />

        <div ref={heroHeaderRef} className="bday-hero__header">
          <p className="bday-hero__date">
            {milestone.celebrationDateLabel} · {milestone.ordinal} Birthday
          </p>
          <p className="bday-hero__eyebrow">a little something for {BIRTHDAY_DETAILS.shortName}</p>
        </div>

        {/* Target heart */}
        <div className="bday-target-wrap" aria-hidden="true">
          <div ref={targetRef} className="bday-target">
            <span ref={heartGlowRef} className="bday-heart__glow" aria-hidden="true" />
            <span ref={targetHeartRef} className="bday-target__heart">
              <svg className="bday-heart__svg" viewBox="0 0 100 92" aria-hidden="true">
                <defs>
                  <radialGradient id="hg" cx="38%" cy="30%" r="80%">
                    <stop offset="0%" stopColor="#ffe2a8" />
                    <stop offset="38%" stopColor="#eb6d2f" />
                    <stop offset="76%" stopColor="#b82238" />
                    <stop offset="100%" stopColor="#6e0e22" />
                  </radialGradient>
                  <linearGradient id="hsheen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,.85)" />
                    <stop offset="34%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>
                <path
                  d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z"
                  fill="url(#hg)"
                />
                <path
                  d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z"
                  fill="url(#hsheen)"
                  opacity=".7"
                />
                <ellipse
                  cx="34"
                  cy="30"
                  rx="8.5"
                  ry="5.4"
                  fill="#fff"
                  opacity=".72"
                  style={{ mixBlendMode: 'screen' }}
                />
              </svg>
            </span>
          </div>
        </div>

        {/* Recurve bow & winged Cupid arrow */}
        <div
          ref={archeryRef}
          className="bday-archery"
          role="button"
          tabIndex={0}
          aria-label="Pull and release, or tap the bow to send the arrow to the heart"
        >
          <div ref={aimRef} className="bday-aim" aria-hidden="true" />

          <svg ref={bowRef} className="bday-bow" viewBox="0 0 460 300" aria-hidden="true">
            <defs>
              <linearGradient id="limb" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#4a2a1a" />
                <stop offset=".18" stopColor="#6b3f24" />
                <stop offset=".5" stopColor="#8a5127" />
                <stop offset=".82" stopColor="#6b3f24" />
                <stop offset="1" stopColor="#4a2a1a" />
              </linearGradient>
              <linearGradient id="limbHi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(255,214,160,.8)" />
                <stop offset="1" stopColor="rgba(255,214,160,0)" />
              </linearGradient>
              <linearGradient id="grip" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2a1a10" />
                <stop offset=".5" stopColor="#5a3822" />
                <stop offset="1" stopColor="#2a1a10" />
              </linearGradient>
            </defs>
            <path
              d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96"
              fill="none"
              stroke="url(#limb)"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96"
              fill="none"
              stroke="url(#limbHi)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity=".7"
            />
            <path
              d="M34 96 C 22 82, 26 70, 40 66"
              fill="none"
              stroke="url(#limb)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M426 96 C 438 82, 434 70, 420 66"
              fill="none"
              stroke="url(#limb)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <rect x="216" y="206" width="28" height="70" rx="9" fill="url(#grip)" />
            <path d="M219 220h22 M219 236h22 M219 252h22" stroke="rgba(0,0,0,.35)" strokeWidth="2" />
            <line
              ref={strLRef}
              x1="40"
              y1="70"
              x2="230"
              y2="96"
              stroke="#9a8068"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              ref={strRRef}
              x1="420"
              y1="70"
              x2="230"
              y2="96"
              stroke="#9a8068"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle ref={servingRef} cx="230" cy="96" r="4.5" fill="#6f5137" />
          </svg>

          <svg ref={arrowRef} className="bday-arrow" viewBox="0 0 64 220" aria-hidden="true">
            <defs>
              <linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#4a2c14" />
                <stop offset=".5" stopColor="#8a5a2c" />
                <stop offset="1" stopColor="#3e2410" />
              </linearGradient>
              <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffe38c" />
                <stop offset=".45" stopColor="#f4a626" />
                <stop offset="1" stopColor="#a85f0e" />
              </linearGradient>
              <linearGradient id="feath" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2a8a8e" />
                <stop offset=".5" stopColor="#0f565b" />
                <stop offset="1" stopColor="#082f32" />
              </linearGradient>
              <linearGradient id="wing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#ffe0c4" />
              </linearGradient>
            </defs>
            <rect x="29.4" y="30" width="5.2" height="168" rx="2.6" fill="url(#shaft)" />
            <g className="bday-arrow__wings">
              <path
                className="wingL"
                d="M31 30 C 10 16, 2 20, 4 34 C 12 30, 20 32, 31 40 Z"
                fill="url(#wing)"
                stroke="rgba(196,132,58,.72)"
                strokeWidth="1.2"
              />
              <path
                className="wingR"
                d="M33 30 C 54 16, 62 20, 60 34 C 52 30, 44 32, 33 40 Z"
                fill="url(#wing)"
                stroke="rgba(196,132,58,.72)"
                strokeWidth="1.2"
              />
            </g>
            <path
              d="M32 12 C 30 7, 22 6.5, 21.5 13 C 21 18, 27 22, 32 27 C 37 22, 43 18, 42.5 13 C 42 6.5, 34 7, 32 12 Z"
              fill="url(#gold)"
              stroke="#a5701a"
              strokeWidth=".8"
            />
            <ellipse
              cx="27"
              cy="13"
              rx="2.6"
              ry="1.7"
              fill="#fff"
              opacity=".8"
              style={{ mixBlendMode: 'screen' }}
            />
            <g>
              <path
                d="M32 150 C 16 156, 10 178, 15 200 C 24 194, 30 184, 32 176 Z"
                fill="url(#feath)"
              />
              <path
                d="M32 150 C 48 156, 54 178, 49 200 C 40 194, 34 184, 32 176 Z"
                fill="url(#feath)"
                opacity=".92"
              />
              <path
                d="M28 160l4 3 M26 170l6 3 M25 180l7 3"
                stroke="rgba(130,12,48,.45)"
                strokeWidth="1"
              />
              <path
                d="M36 160l-4 3 M38 170l-6 3 M39 180l-7 3"
                stroke="rgba(130,12,48,.45)"
                strokeWidth="1"
              />
            </g>
            <path
              d="M29 200 L32 205 L35 200"
              fill="none"
              stroke="#c9a25a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle ref={tipRef} cx="32" cy="9" r="0.6" fill="none" />
          </svg>
        </div>

        <div ref={heroFooterRef} className="bday-hero__footer">
          <p className="bday-hero__hint">pull &amp; release — or tap the bow</p>
          <button
            type="button"
            className="bday-hero__skip"
            onClick={() => {
              controlsRef.current?.jumpToTree();
              setPuzzlesOpen(true);
            }}
          >
            Play puzzles to unlock your letter
          </button>
        </div>
      </section>

      {/* Act 2 — Rose flood */}
      <div ref={floodRef} className="bday-flood" aria-hidden="true" />

      {/* Act 3 — Kinetic typography */}
      <div ref={fieldRef} className="bday-field" aria-hidden="true">
        <div className="bday-blob bday-blob--1" />
        <div className="bday-blob bday-blob--2" />
        <div className="bday-blob bday-blob--3" />
        <div ref={fgridRef} className="bday-fgrid" />
        <div className="bday-fvignette" />

        <div ref={cameraRef} className="bday-camera">
          <p ref={kEyebrowRef} className="bday-kEyebrow">
            make a wish, {BIRTHDAY_DETAILS.shortName}…
          </p>
          <h2 className="bday-headline">
            <span className="bday-hl__line">
              <span className="bday-mask">
                <span className="bday-hl__word">
                  {LINE_1.map((ch, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        line1Refs.current[idx] = el;
                      }}
                      className="bday-hl__ch"
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            </span>
            <span className="bday-hl__line">
              <span className="bday-mask">
                <span className="bday-hl__word">
                  {LINE_2.map((ch, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        line2Refs.current[idx] = el;
                      }}
                      className="bday-hl__ch"
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </h2>
          <svg className="bday-uline" viewBox="0 0 300 26" fill="none" aria-hidden="true">
            <path
              ref={ulinePathRef}
              d="M8 16C56 7 132 4 178 6c30 1 78 5 114 12-40 3-108 4-176 3"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p ref={kSubRef} className="bday-kSub">
            celebrating your {milestone.ordinal} birthday · {milestone.celebrationDateLabel}
          </p>
        </div>

        <div ref={barTopRef} className="bday-bar bday-bar--top" />
        <div ref={barBotRef} className="bday-bar bday-bar--bot" />
      </div>

      {/* Handoff bloom */}
      <div ref={bloomRef} className="bday-bloom" aria-hidden="true" />

      {/* Act 4 — Hand-lettered wish + portrait medallion over the blooming tree */}
      <div ref={wishRef} className="bday-wish">
        <div className="bday-wish__portrait-row">
          <div className="bday-wish__portrait">
            <img
              src={BIRTHDAY_DETAILS.photoUrl}
              alt={`Portrait of ${BIRTHDAY_DETAILS.fullName}`}
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="bday-wish__meta tabular-nums">
              {BIRTHDAY_DETAILS.birthDateFormatted} · {milestone.ordinal} Birthday
            </p>
            <p className="bday-wish__eyebrow">and may this year bloom gently</p>
          </div>
        </div>
        <div className="bday-wish__heroWrap">
          <h1 className="bday-wish__hero">Happy Birthday</h1>
        </div>
        <p className="bday-wish__name">{BIRTHDAY_DETAILS.fullName}</p>
        <span className="bday-wish__rule" />
        <p className="bday-wish__sub">
          May every sunrise bring you a little more hope, and every sunset leave a moment worth remembering.
        </p>
        <div className="bday-wish__actions">
          <button
            type="button"
            className="bday-wish__cta"
            onClick={() => setPuzzlesOpen(true)}
          >
            <Sparkles className="w-4 h-4" />
            Puzzles &amp; Wishes
          </button>
          {letterUnlocked ? (
            <button
              type="button"
              className="bday-wish__cta bday-wish__cta--ghost"
              onClick={() => setLetterOpen(true)}
            >
              <BookOpen className="w-4 h-4" />
              Read Letter
            </button>
          ) : (
            <span className="text-xs sm:text-sm italic font-semibold text-[#0f565b]">
              Complete 2 easy surprises to unlock your letter
            </span>
          )}
        </div>
      </div>

      {/* Official embedded YouTube music player (loops continuously) */}
      <YouTubeMusicPlayer
        playing={soundOn}
        hasInteracted={hasInteracted}
        expanded={showPlayer}
        onCloseExpanded={() => setShowPlayer(false)}
      />

      {/* Quiet music & replay controls */}
      <div className="bday-controls">
        <button
          type="button"
          className="bday-ctrl-btn"
          onClick={() => setShowPlayer((v) => !v)}
          aria-label={showPlayer ? 'Hide music player' : 'Show music player'}
        >
          <Music2 className="w-3.5 h-3.5" />
          <span>{showPlayer ? 'Hide player' : 'Player'}</span>
        </button>

        <button
          type="button"
          className="bday-ctrl-btn"
          onClick={() => {
            setHasInteracted(true);
            toggleSound();
          }}
          aria-label={soundOn ? 'Pause music' : 'Play music'}
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundOn ? 'Music on' : 'Music off'}</span>
        </button>

        {replayReady && (
          <button
            type="button"
            className="bday-ctrl-btn"
            onClick={() => controlsRef.current?.resetAll()}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        )}
      </div>

      {/* Lens vignette + procedural grain */}
      <div className="bday-grade" aria-hidden="true">
        <div className="bday-grade__vignette" />
        <div className="bday-grade__grain" />
      </div>

      {/* Keepsake Letter Modal */}
      <LetterModal
        open={letterOpen}
        onClose={() => setLetterOpen(false)}
        milestone={milestone}
      />

      {/* Interactive Birthday Puzzles & Cake Wish Modal */}
      <SurpriseModal
        open={puzzlesOpen}
        onClose={() => setPuzzlesOpen(false)}
        milestone={milestone}
        onAllComplete={handleAllPuzzlesComplete}
        onOpenLetter={() => setLetterOpen(true)}
      />
    </main>
  );
}
