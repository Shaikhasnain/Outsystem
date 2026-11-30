"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface PortalTransitionProps {
  active: boolean;
  reducedMotion: boolean;
  onMidpoint: () => void;
  onComplete: () => void;
}

/**
 * Expanding concentric circular portal transition (handover 0:00:06-0:00:08)
 * bridging the dark category selector into the white 3D timeline stage.
 */
export function PortalTransition({
  active,
  reducedMotion,
  onMidpoint,
  onComplete,
}: PortalTransitionProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const ringTealRef = useRef<HTMLDivElement>(null);
  const ringAmberRef = useRef<HTMLDivElement>(null);
  const ringBlueRef = useRef<HTMLDivElement>(null);
  const ringWhiteRef = useRef<HTMLDivElement>(null);

  const midpointRef = useRef(onMidpoint);
  const completeRef = useRef(onComplete);
  midpointRef.current = onMidpoint;
  completeRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    if (reducedMotion) {
      midpointRef.current();
      completeRef.current();
      return;
    }

    let midpointFired = false;

    const ctx = gsap.context(() => {
      const rings = [
        ringTealRef.current,
        ringAmberRef.current,
        ringBlueRef.current,
        ringWhiteRef.current,
      ];

      gsap.set(overlayRef.current, { opacity: 1 });
      gsap.set(rings, { scale: 0, opacity: 1 });

      const tl = gsap.timeline({
        onComplete: () => {
          completeRef.current();
        },
      });

      tl.to(
        ringTealRef.current,
        { scale: 1, duration: 0.4, ease: "power3.inOut", force3D: true },
        0
      )
        .to(
          ringAmberRef.current,
          { scale: 1, duration: 0.42, ease: "power3.inOut", force3D: true },
          0.07
        )
        .to(
          ringBlueRef.current,
          { scale: 1, duration: 0.4, ease: "power2.out", force3D: true },
          0.12
        )
        .to(
          ringWhiteRef.current,
          { scale: 1, duration: 0.4, ease: "power2.out", force3D: true },
          0.14
        )
        .to(
          [ringBlueRef.current, ringWhiteRef.current],
          { scale: 3.1, duration: 0.34, ease: "power3.inOut", force3D: true },
          0.42
        )
        .call(
          () => {
            if (!midpointFired) {
              midpointFired = true;
              midpointRef.current();
            }
          },
          undefined,
          0.77
        )
        .to(
          overlayRef.current,
          { opacity: 0, duration: 0.28, ease: "power2.out", force3D: true },
          0.86
        );
    }, overlayRef);

    return () => ctx.revert();
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      <div
        ref={ringTealRef}
        className="absolute h-[210vmax] w-[210vmax] rounded-full bg-[#00b4ad] will-change-transform"
      />
      <div
        ref={ringAmberRef}
        className="absolute h-[110vmin] w-[110vmin] rounded-full bg-[#ffa900] will-change-transform"
      />
      <div
        ref={ringBlueRef}
        className="absolute h-[58vmin] w-[58vmin] rounded-full bg-[#1565ff] will-change-transform"
      />
      <div
        ref={ringWhiteRef}
        className="absolute h-[52vmin] w-[52vmin] rounded-full bg-white will-change-transform"
      />
    </div>
  );
}

