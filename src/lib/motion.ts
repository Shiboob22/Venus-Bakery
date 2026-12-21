// Pure helpers for the motion layer (src/components/Motion.tsx), kept separate so they can be tested.

const RAMP: [number, number[]][] = [[0, [242, 201, 168]], [0.6, [227, 135, 75]], [1, [110, 58, 31]]];

/** Scroll-progress colour: bloom → ember → crust as the page is read. */
export function crustColor(p: number): string {
  let i = 0;
  while (i < RAMP.length - 2 && p > RAMP[i + 1][0]) i++;
  const [a, A] = RAMP[i], [b, B] = RAMP[i + 1];
  const t = Math.max(0, Math.min(1, (p - a) / (b - a)));
  return `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * t)).join(',')})`;
}

type Pt = { x: number; y: number };

/** Keyframes along a quadratic arc from a to b, peaking 140px above the higher point (fly-to-bag). */
export function arcFrames(a: Pt, b: Pt, size: number, n = 14): Keyframe[] {
  const c = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 140 };
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
    const s = t < 0.1 ? 0.6 + t * 5 : 1.1 - t * 0.75;
    return { transform: `translate(${x - size / 2}px, ${y - size / 2}px) scale(${+s.toFixed(3)})`, opacity: t > 0.93 ? 0 : 1, offset: t };
  });
}

/** A scale needle swinging from o to d degrees, overshooting and settling. */
export function needleFrames(o: number, d: number): Keyframe[] {
  const ov = Math.sign(d - o) * Math.max(6, Math.abs(d - o) * 0.3);
  return [
    { rotate: `${o}deg` },
    { rotate: `${d + ov}deg`, offset: 0.42 },
    { rotate: `${d - ov * 0.45}deg`, offset: 0.68 },
    { rotate: `${d + ov * 0.15}deg`, offset: 0.86 },
    { rotate: `${d}deg` },
  ];
}
