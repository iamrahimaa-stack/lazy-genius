import { memo, useMemo, type CSSProperties } from 'react';

interface HeartSpec {
  id: number;
  size: number;
  leftPct: number;
  driftPx: number;
  durationSec: number;
  delaySec: number;
  rotStartDeg: number;
  rotEndDeg: number;
  colorVar: string;
  opacity: number;
}

const HEART_PALETTE: Array<{ colorVar: string; opacity: number }> = [
  { colorVar: 'var(--heart-1)', opacity: 0.5 },
  { colorVar: 'var(--heart-2)', opacity: 0.5 },
  { colorVar: 'var(--heart-3)', opacity: 0.5 },
  { colorVar: 'var(--heart-4)', opacity: 0.5 },
  { colorVar: 'var(--heart-5)', opacity: 0.35 },
  { colorVar: 'var(--heart-6)', opacity: 0.35 },
  { colorVar: 'var(--heart-7)', opacity: 0.35 },
];

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

function generateHearts(count = 24): HeartSpec[] {
  // Stratified tiers ensure a balanced mix of small (14-30), medium (31-50), and large (51-72)
  return Array.from({ length: count }, (_, i) => {
    const tier = i % 3;
    const minSize = tier === 0 ? 14 : tier === 1 ? 31 : 51;
    const maxSize = tier === 0 ? 30 : tier === 1 ? 50 : 72;
    const size = Math.round(minSize + Math.random() * (maxSize - minSize));

    // Larger hearts move slower (10s for 14px -> 28s for 72px)
    const sizeRatio = (size - 14) / (72 - 14);
    const jitter = (Math.random() - 0.5) * 1.4;
    const durationSec = Number(
      Math.min(28, Math.max(10, 10 + sizeRatio * 18 + jitter)).toFixed(2),
    );

    const delaySec = Number((-(Math.random() * durationSec)).toFixed(2));
    const leftPct = Number((Math.random() * 100).toFixed(2));
    const driftPx = Math.round((Math.random() - 0.5) * 120); // -60px to 60px
    const rotStartDeg = Math.round((Math.random() - 0.5) * 30); // -15deg to 15deg
    const rotEndDeg = Math.round((Math.random() - 0.5) * 30);

    const swatch = HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)];

    return {
      id: i,
      size,
      leftPct,
      driftPx,
      durationSec,
      delaySec,
      rotStartDeg,
      rotEndDeg,
      colorVar: swatch.colorVar,
      opacity: swatch.opacity,
    };
  });
}

export const HeartsBackground = memo(function HeartsBackground() {
  const hearts = useMemo(() => generateHearts(24), []);

  return (
    <div aria-hidden="true" className="hearts-layer">
      {hearts.map((heart) => {
        const style = {
          left: `${heart.leftPct}%`,
          width: `${heart.size}px`,
          height: `${heart.size}px`,
          color: heart.colorVar,
          opacity: heart.opacity,
          animationDuration: `${heart.durationSec}s`,
          animationDelay: `${heart.delaySec}s`,
          '--drift': `${heart.driftPx}px`,
          '--rot-start': `${heart.rotStartDeg}deg`,
          '--rot-end': `${heart.rotEndDeg}deg`,
        } as CSSProperties;

        return (
          <svg
            key={heart.id}
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="none"
            className="heart-item"
            style={style}
          >
            <path d={HEART_PATH} />
          </svg>
        );
      })}
    </div>
  );
});
