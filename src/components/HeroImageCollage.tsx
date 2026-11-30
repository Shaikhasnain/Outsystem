"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { TIMELINE_DATA } from "@/data/timeline";

interface HeroImageCollageProps {
  active: boolean;
  preload: boolean;
  reducedMotion: boolean;
}

interface PrintItem {
  id: number;
  src: string;
  nx: number;
  ny: number;
  rot: number;
  gone: boolean;
}

/** Pre-curated round-robin pool of 24 timeline images across Memes, Streaming & Headlines */
const HERO_TIMELINE_POOL: string[] = (() => {
  const buckets = [
    TIMELINE_DATA.memes.flatMap((m) => m.images),
    TIMELINE_DATA.tvShows.flatMap((m) => m.images),
    TIMELINE_DATA.news.flatMap((m) => m.images),
  ];
  const maxLen = Math.max(...buckets.map((b) => b.length));
  const list: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < maxLen && list.length < 24; i++) {
    for (const bucket of buckets) {
      const src = bucket[i];
      if (src && !seen.has(src)) {
        seen.add(src);
        list.push(src);
        if (list.length >= 24) break;
      }
    }
  }
  return list;
})();

const MAX_ACTIVE_PRINTS = 10;
const STEP_RATIO = 0.038;
const MIN_SPAWN_INTERVAL_MS = 45;
const INTRO_DURATION_SEC = 0.95;

const DESKTOP_CONTROL_POINTS: [number, number][] = [
  [0.24, 0.72],
  [0.32, 0.32],
  [0.40, 0.66],
  [0.48, 0.26],
  [0.56, 0.64],
  [0.64, 0.28],
  [0.74, 0.58],
  [0.62, 0.48],
  [0.52, 0.38],
  [0.42, 0.54],
];

const MOBILE_CONTROL_POINTS: [number, number][] = [
  [0.18, 0.75],
  [0.35, 0.28],
  [0.72, 0.36],
  [0.25, 0.55],
  [0.78, 0.70],
  [0.52, 0.46],
];

interface SplineTable {
  pts: [number, number][];
  len: number[];
  totalLength: number;
}

function buildSpline(
  points: [number, number][],
  width: number,
  height: number
): SplineTable {
  const scaled = points.map<[number, number]>(([nx, ny]) => [
    nx * width,
    ny * height,
  ]);
  const pts: [number, number][] = [];
  const subdivisions = 36;

  for (let i = 0; i < scaled.length - 1; i++) {
    const p0 = scaled[Math.max(0, i - 1)];
    const p1 = scaled[i];
    const p2 = scaled[i + 1];
    const p3 = scaled[Math.min(scaled.length - 1, i + 2)];

    for (let j = 0; j < subdivisions; j++) {
      const t = j / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      const interp = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      pts.push([
        interp(p0[0], p1[0], p2[0], p3[0]),
        interp(p0[1], p1[1], p2[1], p3[1]),
      ]);
    }
  }
  pts.push(scaled[scaled.length - 1]);

  const len = [0];
  for (let i = 1; i < pts.length; i++) {
    len.push(
      len[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    );
  }
  return { pts, len, totalLength: len[len.length - 1] };
}

function sampleSpline(spline: SplineTable, dist: number): [number, number] {
  const { pts, len, totalLength } = spline;
  const clamped = Math.min(totalLength, Math.max(0, dist));
  let lo = 0;
  let hi = len.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (len[mid] < clamped) lo = mid;
    else hi = mid;
  }
  const t = (clamped - len[lo]) / Math.max(1e-6, len[hi] - len[lo]);
  return [
    pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t,
    pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t,
  ];
}

interface PrintCardProps {
  item: PrintItem;
  reducedMotion: boolean;
}

const PrintCard = memo(function PrintCard({
  item,
  reducedMotion,
}: PrintCardProps) {
  const cardRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (reducedMotion) {
      gsap.set(el, {
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        opacity: 1,
        rotation: item.rot,
      });
      return;
    }

    gsap.fromTo(
      el,
      {
        xPercent: -50,
        yPercent: -50,
        scale: 0.22,
        opacity: 0,
        rotation: item.rot - 26,
      },
      {
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        opacity: 1,
        rotation: item.rot,
        duration: 0.52,
        ease: "back.out(1.7)",
        force3D: true,
        overwrite: "auto",
      }
    );

    return () => {
      gsap.killTweensOf(el);
    };
  }, [item.rot, reducedMotion]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !item.gone) return;

    if (reducedMotion) {
      gsap.set(el, { opacity: 0 });
      return;
    }

    gsap.to(el, {
      scale: 0.58,
      opacity: 0,
      duration: 0.4,
      ease: "power2.inOut",
      force3D: true,
      overwrite: "auto",
    });
  }, [item.gone, reducedMotion]);

  return (
    <span
      ref={cardRef}
      style={{
        left: `${item.nx * 100}%`,
        top: `${item.ny * 100}%`,
      }}
      className="absolute block w-[38vw] max-w-[295px] overflow-hidden rounded-xl border border-slate-200/95 bg-white p-1.5 opacity-0 shadow-[0_10px_24px_rgba(14,14,15,0.16)] will-change-transform md:w-[19vw] md:min-w-[195px]"
    >
      <img
        src={item.src}
        alt=""
        draggable={false}
        decoding="sync"
        className="block h-auto w-full rounded-lg object-cover"
      />
    </span>
  );
});

export function HeroImageCollage({
  active,
  preload,
  reducedMotion,
}: HeroImageCollageProps) {
  const [prints, setPrints] = useState<PrintItem[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const printsRef = useRef<PrintItem[]>([]);
  const decodedSetRef = useRef<Set<string>>(new Set());
  const nextIdRef = useRef(0);
  const poolIndexRef = useRef(0);
  const accumDistRef = useRef(0);
  const lastSpawnAtRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const removeTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  // Preload and pre-decode all 24 curated pool images immediately (even during Preloader)
  useEffect(() => {
    if (!preload) return;
    let cancelled = false;

    HERO_TIMELINE_POOL.forEach((src) => {
      if (decodedSetRef.current.has(src)) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      const markDecoded = () => {
        if (!cancelled) {
          decodedSetRef.current.add(src);
        }
      };
      if (typeof img.decode === "function") {
        img.decode().then(markDecoded, markDecoded);
      } else {
        img.onload = markDecoded;
        img.onerror = markDecoded;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [preload]);

  const pickNextDecodedSrc = useCallback((): string | null => {
    if (HERO_TIMELINE_POOL.length === 0) return null;
    for (let offset = 0; offset < HERO_TIMELINE_POOL.length; offset++) {
      const idx = (poolIndexRef.current + offset) % HERO_TIMELINE_POOL.length;
      const candidate = HERO_TIMELINE_POOL[idx];
      if (decodedSetRef.current.has(candidate)) {
        poolIndexRef.current = idx + 1;
        return candidate;
      }
    }
    const fallback =
      HERO_TIMELINE_POOL[poolIndexRef.current % HERO_TIMELINE_POOL.length];
    poolIndexRef.current += 1;
    return fallback;
  }, []);

  const spawnPrint = useCallback(
    (x: number, y: number) => {
      const stage = stageRef.current;
      if (!stage) return;

      const src = pickNextDecodedSrc();
      if (!src) return;

      const stageW = stage.clientWidth || window.innerWidth;
      const stageH = stage.clientHeight || window.innerHeight;
      const nx = Math.max(0.05, Math.min(0.95, x / stageW));
      const ny = Math.max(0.08, Math.min(0.92, y / stageH));

      const id = ++nextIdRef.current;
      const rot = Math.round((Math.random() - 0.5) * 32);

      const added: PrintItem = {
        id,
        src,
        nx,
        ny,
        rot,
        gone: false,
      };

      const nextList = [...printsRef.current, added];
      const liveItems = nextList.filter((p) => !p.gone);
      let retiredId: number | null = null;

      if (liveItems.length > MAX_ACTIVE_PRINTS) {
        retiredId = liveItems[0].id;
      }

      const committed =
        retiredId !== null
          ? nextList.map((p) => (p.id === retiredId ? { ...p, gone: true } : p))
          : nextList;

      printsRef.current = committed;
      setPrints(committed);

      if (retiredId !== null) {
        const targetId = retiredId;
        const timer = setTimeout(() => {
          removeTimersRef.current.delete(timer);
          const filtered = printsRef.current.filter((p) => p.id !== targetId);
          printsRef.current = filtered;
          setPrints(filtered);
        }, 420);
        removeTimersRef.current.add(timer);
      }
    },
    [pickNextDecodedSrc]
  );

  // Initial spline sweep after loader completes
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !active) {
      printsRef.current = [];
      setPrints([]);
      accumDistRef.current = 0;
      lastPointerRef.current = null;
      return;
    }

    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    const isMobile = window.matchMedia("(max-width: 899px)").matches;
    const spline = buildSpline(
      isMobile ? MOBILE_CONTROL_POINTS : DESKTOP_CONTROL_POINTS,
      w,
      h
    );

    if (reducedMotion) {
      for (let i = 0; i < 6; i++) {
        const [x, y] = sampleSpline(spline, ((i + 1) / 7) * spline.totalLength);
        spawnPrint(x, y);
      }
      return;
    }

    const stepPx = w * STEP_RATIO;
    const halfStep = stepPx * 0.5;
    let cursorDist = 0;
    let prevPt = sampleSpline(spline, 0);
    const tweenState = { s: 0 };

    // Spawn first card cleanly right as intro starts so center has zero empty gap
    spawnPrint(prevPt[0], prevPt[1]);

    const tween = gsap.to(tweenState, {
      s: 1,
      duration: INTRO_DURATION_SEC,
      ease: "power1.inOut",
      onUpdate: () => {
        const targetDist = tweenState.s * spline.totalLength;
        while (cursorDist < targetDist - 0.01) {
          cursorDist = Math.min(targetDist, cursorDist + halfStep);
          const pt = sampleSpline(spline, cursorDist);
          accumDistRef.current += Math.hypot(
            pt[0] - prevPt[0],
            pt[1] - prevPt[1]
          );
          if (accumDistRef.current >= stepPx) {
            accumDistRef.current = 0;
            spawnPrint(pt[0], pt[1]);
          }
          prevPt = pt;
        }
      },
    });

    const timers = removeTimersRef.current;
    return () => {
      tween.kill();
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, [active, reducedMotion, spawnPrint]);

  // Smooth cursor-trail print spawning across Hero section
  useEffect(() => {
    const stage = stageRef.current;
    const heroSection = stage?.parentElement;
    if (!stage || !heroSection || !active || reducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button")) {
        lastPointerRef.current = null;
        return;
      }

      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const prev = lastPointerRef.current;
      if (!prev) {
        lastPointerRef.current = { x, y };
        return;
      }

      const delta = Math.hypot(x - prev.x, y - prev.y);
      lastPointerRef.current = { x, y };

      accumDistRef.current += delta;
      const threshold = (stage.clientWidth || window.innerWidth) * STEP_RATIO;
      const now = performance.now();

      if (
        accumDistRef.current >= threshold &&
        now - lastSpawnAtRef.current >= MIN_SPAWN_INTERVAL_MS
      ) {
        accumDistRef.current = 0;
        lastSpawnAtRef.current = now;
        spawnPrint(x, y);
      }
    };

    const handlePointerLeave = () => {
      lastPointerRef.current = null;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a")) return;
      const rect = stage.getBoundingClientRect();
      spawnPrint(e.clientX - rect.left, e.clientY - rect.top);
    };

    heroSection.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    heroSection.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    heroSection.addEventListener("pointerup", handlePointerUp, {
      passive: true,
    });

    return () => {
      heroSection.removeEventListener("pointermove", handlePointerMove);
      heroSection.removeEventListener("pointerleave", handlePointerLeave);
      heroSection.removeEventListener("pointerup", handlePointerUp);
    };
  }, [active, reducedMotion, spawnPrint]);

  return (
    <div
      ref={stageRef}
      data-testid="hero-image-collage"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {prints.map((item) => (
        <PrintCard key={item.id} item={item} reducedMotion={reducedMotion} />
      ))}
    </div>
  );
}
