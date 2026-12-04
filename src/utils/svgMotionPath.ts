export interface Point2D {
  x: number;
  y: number;
}

export interface CubicSegment {
  p0: Point2D;
  c1: Point2D;
  c2: Point2D;
  p1: Point2D;
}

interface LutSample {
  x: number;
  y: number;
  angle: number;
  cumLen: number;
}

export interface MotionPathSampler {
  svgPathD: string;
  totalLength: number;
  sampleAtProgress: (progress: number) => { x: number; y: number; angle: number };
}

function evalCubic(seg: CubicSegment, t: number): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x:
      uuu * seg.p0.x +
      3 * uu * t * seg.c1.x +
      3 * u * tt * seg.c2.x +
      ttt * seg.p1.x,
    y:
      uuu * seg.p0.y +
      3 * uu * t * seg.c1.y +
      3 * u * tt * seg.c2.y +
      ttt * seg.p1.y,
  };
}

function evalCubicDerivative(seg: CubicSegment, t: number): Point2D {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (seg.c1.x - seg.p0.x) +
      6 * u * t * (seg.c2.x - seg.c1.x) +
      3 * t * t * (seg.p1.x - seg.c2.x),
    y:
      3 * u * u * (seg.c1.y - seg.p0.y) +
      6 * u * t * (seg.c2.y - seg.c1.y) +
      3 * t * t * (seg.p1.y - seg.c2.y),
  };
}

/**
 * Builds an exact SVG `d` string plus a constant-speed arc-length sampler
 * returning `(x, y, angle)` in the same SVG coordinate space.
 */
export function createMotionPath(segments: CubicSegment[], samplesPerSeg = 60): MotionPathSampler {
  if (segments.length === 0) {
    return {
      svgPathD: '',
      totalLength: 0,
      sampleAtProgress: () => ({ x: 0, y: 0, angle: 90 }),
    };
  }

  const dParts: string[] = [`M ${segments[0].p0.x} ${segments[0].p0.y}`];
  for (const seg of segments) {
    dParts.push(
      `C ${seg.c1.x} ${seg.c1.y}, ${seg.c2.x} ${seg.c2.y}, ${seg.p1.x} ${seg.p1.y}`
    );
  }
  const svgPathD = dParts.join(' ');

  const lut: LutSample[] = [];
  let cumLen = 0;
  let prevPt = segments[0].p0;

  for (let sIdx = 0; sIdx < segments.length; sIdx++) {
    const seg = segments[sIdx];
    const startStep = sIdx === 0 ? 0 : 1;
    for (let i = startStep; i <= samplesPerSeg; i++) {
      const t = i / samplesPerSeg;
      const pt = evalCubic(seg, t);
      const deriv = evalCubicDerivative(seg, t);
      const angle = (Math.atan2(deriv.y, deriv.x) * 180) / Math.PI;
      if (lut.length > 0) {
        const dx = pt.x - prevPt.x;
        const dy = pt.y - prevPt.y;
        cumLen += Math.hypot(dx, dy);
      }
      lut.push({ x: pt.x, y: pt.y, angle, cumLen });
      prevPt = pt;
    }
  }

  const totalLength = cumLen || 1;

  const sampleAtProgress = (rawProgress: number): { x: number; y: number; angle: number } => {
    const p = Math.min(1, Math.max(0, rawProgress));
    const targetLen = p * totalLength;

    let lo = 0;
    let hi = lut.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (lut[mid].cumLen < targetLen) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const a = lut[lo];
    const b = lut[hi];
    const span = b.cumLen - a.cumLen;
    const ratio = span > 0.0001 ? (targetLen - a.cumLen) / span : 0;

    return {
      x: a.x + (b.x - a.x) * ratio,
      y: a.y + (b.y - a.y) * ratio,
      angle: a.angle + (b.angle - a.angle) * ratio,
    };
  };

  return { svgPathD, totalLength, sampleAtProgress };
}
