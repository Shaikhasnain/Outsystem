"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface PreloaderProps {
  onRevealReady: () => void;
  onComplete: () => void;
  reducedMotion: boolean;
}

export function Preloader({
  onRevealReady,
  onComplete,
  reducedMotion,
}: PreloaderProps) {
  const [dismissed, setDismissed] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const onRevealReadyRef = useRef(onRevealReady);
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  onRevealReadyRef.current = onRevealReady;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (finishedRef.current) return;

    if (reducedMotion) {
      if (percentRef.current) percentRef.current.textContent = "100%";
      finishedRef.current = true;
      onRevealReadyRef.current();
      const timer = setTimeout(() => {
        setDismissed(true);
        onCompleteRef.current();
      }, 180);
      return () => clearTimeout(timer);
    }

    const counter = { value: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          finishedRef.current = true;
          setDismissed(true);
          onCompleteRef.current();
        },
      });

      tl.to(counter, {
        value: 100,
        duration: 1.05,
        ease: "power2.inOut",
        onUpdate: () => {
          if (percentRef.current) {
            percentRef.current.textContent = `${Math.round(counter.value)}%`;
          }
        },
      })
        .call(() => {
          onRevealReadyRef.current();
        })
        .to(overlayRef.current, {
          opacity: 0,
          duration: 0.38,
          delay: 0.08,
          ease: "power2.inOut",
          force3D: true,
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Loading experience"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-white px-6"
    >
      {/* GPU-composited concentric red & white expansion waves */}
      <div
        aria-hidden="true"
        className="loader-wave-red pointer-events-none absolute top-1/2 left-1/2 h-[145vmax] w-[145vmax] rounded-full bg-[#ff2400]"
      />
      <div
        aria-hidden="true"
        className="loader-wave-white pointer-events-none absolute top-1/2 left-1/2 h-[145vmax] w-[145vmax] rounded-full bg-white"
      />
      <div
        aria-hidden="true"
        className="loader-dot-pulse pointer-events-none absolute top-1/2 left-1/2 h-36 w-36 rounded-full"
      />

      {/* Inner circular percentage badge */}
      <div className="relative z-10 flex h-64 w-64 flex-col items-center justify-center rounded-full bg-white px-6 text-center shadow-xl sm:h-[270px] sm:w-[270px]">
        <span
          ref={percentRef}
          className="text-5xl font-bold tracking-tight text-[#80858c] tabular-nums sm:text-[65px]"
        >
          {reducedMotion ? "100%" : "0%"}
        </span>
        <p className="mt-3 text-sm font-medium leading-snug text-[#39414a] sm:text-lg">
          Loading what’s happened while you were coding...
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          onRevealReadyRef.current();
          setDismissed(true);
          onCompleteRef.current();
        }}
        className="fixed bottom-8 left-1/2 z-20 -translate-x-1/2 rounded-full border border-slate-300 bg-white/90 px-4 py-1.5 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur-sm transition hover:border-[#ff2400] hover:text-[#ff2400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
      >
        Skip intro
      </button>
    </div>
  );
}
