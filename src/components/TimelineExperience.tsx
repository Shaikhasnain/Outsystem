"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CASE_STUDIES,
  CATEGORIES,
  CategoryId,
  MONTH_TICKS,
  TIMELINE_DATA,
  TIMELINE_INSIGHTS,
} from "@/data/timeline";
import { OutSystemsLogo } from "./OutSystemsLogo";

gsap.registerPlugin(ScrollTrigger);

interface TimelineExperienceProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  onReachFooter: () => void;
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  resetToken: number;
}

interface FlattenedItem {
  key: string;
  kind: "month" | "image";
  month: string;
  monthIndex: number;
  progress: number;
  src?: string;
}

const QUADRANT_POSITIONS = [
  { x: -24, y: -22 }, // top-left
  { x: -25, y: 20 },  // bottom-left
  { x: 24, y: 21 },   // bottom-right
  { x: 23, y: -23 },  // top-right
];

export function TimelineExperience({
  activeCategory,
  onSelectCategory,
  onReachFooter,
  progressRef,
  reducedMotion,
  resetToken,
}: TimelineExperienceProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const ringProgressRef = useRef<SVGCircleElement>(null);
  const hudCircleRef = useRef<HTMLDivElement>(null);
  const insightWrapRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const moveDotRef = useRef<HTMLSpanElement>(null);
  const mobileBarFillRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const monthLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sliderPillRef = useRef<HTMLSpanElement>(null);

  const [activeMonthIndex, setActiveMonthIndex] = useState(0);
  const [activeInsightIndex, setActiveInsightIndex] = useState(0);
  const [unlockedStudies, setUnlockedStudies] = useState<string[]>([]);
  const [openStudyId, setOpenStudyId] = useState<string | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  const months = TIMELINE_DATA[activeCategory];

  const items: FlattenedItem[] = useMemo(() => {
    const list: FlattenedItem[] = [];
    const railSteps = Math.max(1, MONTH_TICKS.length - 1);

    months.forEach((m, monthIdx) => {
      const monthProgress = monthIdx / railSteps;
      list.push({
        key: `${activeCategory}-month-${m.month}-${monthIdx}`,
        kind: "month",
        month: m.month,
        monthIndex: monthIdx,
        progress: monthProgress,
      });

      const imgCount = m.images.length;
      m.images.forEach((src, imgIdx) => {
        const imgProgress =
          (monthIdx + (imgIdx + 1) / (imgCount + 1)) / railSteps;
        list.push({
          key: `${activeCategory}-img-${monthIdx}-${imgIdx}`,
          kind: "image",
          month: m.month,
          monthIndex: monthIdx,
          progress: imgProgress,
          src,
        });
      });
    });

    return list;
  }, [activeCategory, months]);

  // Animate sliding tab indicator pill with GSAP
  const updateTabPill = useCallback(() => {
    const activeIdx = CATEGORIES.findIndex((c) => c.id === activeCategory);
    const activeBtn = tabRefs.current[activeIdx];
    const pill = sliderPillRef.current;
    if (!activeBtn || !pill) return;

    gsap.to(pill, {
      x: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      duration: reducedMotion ? 0 : 0.42,
      ease: "power3.out",
    });
  }, [activeCategory, reducedMotion]);

  useEffect(() => {
    updateTabPill();
    window.addEventListener("resize", updateTabPill);
    return () => window.removeEventListener("resize", updateTabPill);
  }, [updateTabPill]);

  // Animate center circle text swap smoothly with GSAP
  useEffect(() => {
    if (reducedMotion || !insightWrapRef.current) return;
    gsap.fromTo(
      insightWrapRef.current,
      { opacity: 0, y: 10, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out" }
    );
  }, [activeInsightIndex, reducedMotion]);

  // Smoothly scale up active month label on the right-side timeline rail
  useEffect(() => {
    monthLabelRefs.current.forEach((el, idx) => {
      if (!el) return;
      const isActive = idx === activeMonthIndex;
      if (reducedMotion) {
        gsap.set(el, { scale: 1, x: 0 });
      } else {
        gsap.to(el, {
          scale: isActive ? 1.28 : 1,
          x: isActive ? -3 : 0,
          duration: isActive ? 0.36 : 0.28,
          ease: isActive ? "back.out(1.7)" : "power2.out",
          overwrite: "auto",
        });
      }
    });
  }, [activeMonthIndex, reducedMotion]);

  // Reset scroll & state when category changes or resetToken bumps
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    progressRef.current = 0;
    setActiveMonthIndex(0);
    setActiveInsightIndex(0);
    setUnlockedStudies([]);
    setOpenStudyId(null);
    setHasScrolled(false);

    if (!reducedMotion && hudCircleRef.current) {
      gsap.fromTo(
        hudCircleRef.current,
        { scale: 0.78, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.65, ease: "power3.out", clearProps: "transform" }
      );
    }
  }, [activeCategory, resetToken, progressRef, reducedMotion]);

  // Close open case study popover on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenStudyId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Main GSAP ScrollTrigger + damped ticker loop for silky 3D depth tunnel
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const circleRadius = 152;
    const circleCircumference = 2 * Math.PI * circleRadius;
    let targetProgress = 0;
    let smoothedProgress = 0;
    let footerTriggered = false;
    let lastMonth = -1;
    let lastInsight = -1;
    let lastUnlockedKey = "";

    const renderAtProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      progressRef.current = clamped;

      if (clamped > 0.015) {
        setHasScrolled((prev) => (prev ? prev : true));
      }

      if (ringProgressRef.current) {
        ringProgressRef.current.style.strokeDashoffset = String(
          circleCircumference * (1 - clamped)
        );
      }

      if (lineFillRef.current) {
        lineFillRef.current.style.transform = `scaleY(${clamped})`;
      }
      if (moveDotRef.current) {
        moveDotRef.current.style.top = `${clamped * 100}%`;
      }
      if (mobileBarFillRef.current) {
        mobileBarFillRef.current.style.transform = `scaleX(${clamped})`;
      }

      const total = items.length;
      const railSteps = Math.max(1, MONTH_TICKS.length - 1);
      const isNarrow = window.innerWidth < 640;
      const xMultiplier = isNarrow ? 0.62 : 1;
      const yMultiplier = isNarrow ? 0.85 : 1;

      for (let i = 0; i < total; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const itemCenter = items[i].progress;
        const delta = (clamped - itemCenter) * (railSteps * 2.4);
        const isMonth = items[i].kind === "month";

        if (isMonth ? delta < -1.15 || delta > 1.05 : delta < -3.0 || delta > 1.5) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }

        el.style.visibility = "visible";

        const quad = QUADRANT_POSITIONS[i % QUADRANT_POSITIONS.length];

        if (reducedMotion) {
          const dist = Math.abs(delta);
          const opacity = Math.max(0, 1 - dist * 0.95);
          const xOffset = isMonth ? 0 : quad.x * 0.85 * xMultiplier;
          const yOffset = isMonth ? -28 : quad.y * 0.85 * yMultiplier;
          el.style.opacity = String(opacity);
          el.style.transform = `translate3d(calc(-50% + ${xOffset}vw), calc(-50% + ${yOffset}vh), 0) scale(1)`;
        } else {
          const z = delta < 0 ? delta * 430 : delta * 340;
          const scale =
            delta < 0
              ? Math.max(0.22, 1 + delta * 0.25)
              : 1 + delta * 0.28;
          const opacity = isMonth
            ? delta < 0
              ? Math.max(0, 1 + delta / 1.15)
              : Math.max(0, 1 - delta / 1.05)
            : delta < 0
              ? Math.max(0, Math.min(1, 1 + delta / 2.6))
              : Math.max(0, 1 - delta / 1.25);

          const spread =
            delta < 0 ? 0.65 + (1 + delta / 3.0) * 0.45 : 1.1 + delta * 0.28;
          const xOffset = isMonth ? 0 : quad.x * spread * xMultiplier;
          const yOffset = isMonth
            ? isNarrow
              ? -32.5
              : -31
            : quad.y * spread * yMultiplier;

          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(calc(-50% + ${xOffset.toFixed(
            2
          )}vw), calc(-50% + ${yOffset.toFixed(2)}vh), ${z.toFixed(
            1
          )}px) scale(${scale.toFixed(3)})`;
        }
      }

      // Synchronize active month strictly with the progress dot's position on the rail
      const currentMonth = Math.min(
        railSteps,
        Math.floor(clamped * railSteps + 0.0001)
      );

      if (currentMonth !== lastMonth) {
        lastMonth = currentMonth;
        setActiveMonthIndex(currentMonth);
      }

      let nextInsight = 0;
      if (clamped >= 0.65) nextInsight = 3;
      else if (clamped >= 0.25) nextInsight = 2;
      else if (clamped > 0.02) nextInsight = 1;

      if (nextInsight !== lastInsight) {
        lastInsight = nextInsight;
        setActiveInsightIndex(nextInsight);
      }

      const unlocked = CASE_STUDIES.filter((cs) => clamped >= cs.threshold).map(
        (cs) => cs.id
      );
      const unlockedKey = unlocked.join(",");
      if (unlockedKey !== lastUnlockedKey) {
        lastUnlockedKey = unlockedKey;
        setUnlockedStudies(unlocked);
      }

      if (clamped >= 0.985 && !footerTriggered) {
        footerTriggered = true;
        onReachFooter();
      } else if (clamped < 0.96) {
        footerTriggered = false;
      }
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          targetProgress = self.progress;
          if (reducedMotion) {
            smoothedProgress = targetProgress;
            renderAtProgress(smoothedProgress);
          }
        },
      });
    });

    const onTick = () => {
      if (reducedMotion) return;
      const diff = targetProgress - smoothedProgress;
      if (Math.abs(diff) > 0.0001) {
        smoothedProgress += diff * 0.11;
        renderAtProgress(smoothedProgress);
      }
    };

    if (!reducedMotion) {
      gsap.ticker.add(onTick);
    }

    renderAtProgress(0);
    ScrollTrigger.refresh();

    return () => {
      if (!reducedMotion) {
        gsap.ticker.remove(onTick);
      }
      ctx.revert();
    };
  }, [items, onReachFooter, progressRef, reducedMotion]);

  const jumpToMonth = (monthIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const railSteps = Math.max(1, MONTH_TICKS.length - 1);
    const clampedIdx = Math.max(0, Math.min(railSteps, monthIdx));
    const ratio = clampedIdx / railSteps;
    const maxScroll = track.offsetHeight - window.innerHeight;
    const targetY = Math.max(0, maxScroll * ratio);
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % CATEGORIES.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + CATEGORIES.length) % CATEGORIES.length;
    else return;

    e.preventDefault();
    const nextCat = CATEGORIES[nextIdx];
    onSelectCategory(nextCat.id);
    tabRefs.current[nextIdx]?.focus();
  };

  const circleRadius = 152;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const currentMonthLabel =
    activeMonthIndex >= months.length
      ? "October"
      : (months[activeMonthIndex]?.month ?? "October");

  return (
    <section
      aria-label="Interactive year in review timeline"
      className="relative w-full"
      onClick={() => setOpenStudyId(null)}
    >
      {/* Virtual scroll track driving the scrubbed 3D tunnel */}
      <div
        ref={trackRef}
        className="relative w-full"
        style={{ height: "4200vh" }}
      />

      {/* Mobile Compact Month Progress Strip */}
      <div className="fixed top-[66px] right-0 left-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-2 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>2021</span>
          <span className="font-bold text-[#ff2400]">{currentMonthLabel}</span>
          <span>2020</span>
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            ref={mobileBarFillRef}
            style={{ transformOrigin: "left", transform: "scaleX(0)" }}
            className="h-full w-full bg-[#ff2400]"
          />
        </div>
      </div>

      {/* Fixed 3D Stage */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        <div
          className="relative h-full w-full"
          style={{ perspective: "1100px", transformStyle: "preserve-3d" }}
        >
          <ul className="relative m-0 h-full w-full list-none p-0">
            {items.map((item, idx) => (
              <li
                key={item.key}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                style={{
                  opacity: 0,
                  visibility: "hidden",
                  willChange: "transform, opacity",
                }}
                className={
                  item.kind === "month"
                    ? "pointer-events-none absolute top-1/2 left-1/2 select-none text-center"
                    : "pointer-events-none absolute top-1/2 left-1/2 w-36 sm:w-52 md:w-64"
                }
              >
                {item.kind === "month" ? (
                  <span className="inline-block rounded-full bg-white/85 px-5 py-1.5 text-2xl font-bold tracking-tight text-slate-900 shadow-sm backdrop-blur-sm sm:text-5xl">
                    {item.month}
                  </span>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur-sm">
                    <img
                      src={item.src}
                      alt={`${item.month} ${activeCategory} highlight`}
                      loading={item.monthIndex <= 1 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-auto w-full rounded-xl object-contain"
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Center Circular Progress HUD & Orbiting Circular Case Study Cards */}
      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-4">
        <div
          ref={hudCircleRef}
          className="relative flex h-64 w-64 items-center justify-center rounded-full bg-white/88 shadow-2xl shadow-slate-900/5 backdrop-blur-md sm:h-80 sm:w-80 md:h-[340px] md:w-[340px]"
        >
          <svg
            viewBox="0 0 340 340"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="170"
              cy="170"
              r={circleRadius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2.5"
            />
            <circle
              ref={ringProgressRef}
              cx="170"
              cy="170"
              r={circleRadius}
              fill="none"
              stroke="#ff2400"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circleCircumference}
              strokeDashoffset={circleCircumference}
            />
          </svg>

          {/* Center Circle Text (z-10, stays cleanly visible behind open z-50 circular card) */}
          <div ref={insightWrapRef} className="relative z-10 px-6 text-center sm:px-9">
            <p className="text-[11px] font-bold tracking-widest text-[#ff2400] uppercase">
              {currentMonthLabel}
            </p>
            <h2 className="mt-1.5 text-base font-bold leading-snug text-slate-900 sm:text-xl md:text-2xl">
              {TIMELINE_INSIGHTS[activeInsightIndex]?.text}
            </h2>
          </div>

          {/* Orbiting Case Study Milestone Nodes */}
          {CASE_STUDIES.map((study) => {
            const isUnlocked = unlockedStudies.includes(study.id);
            const isOpen = openStudyId === study.id;
            const rad = (study.angleDeg * Math.PI) / 180;
            const xPct = 50 + Math.cos(rad) * 50;
            const yPct = 50 + Math.sin(rad) * 50;
            const isLeftSide = study.angleDeg > 90 && study.angleDeg < 270;

            return (
              <div
                key={study.id}
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                }}
                onMouseEnter={() => {
                  if (isUnlocked) setOpenStudyId(study.id);
                }}
                onMouseLeave={() => {
                  setOpenStudyId((prev) => (prev === study.id ? null : prev));
                }}
                className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                  isOpen ? "z-50" : "z-30"
                } ${
                  isUnlocked
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-0 opacity-0"
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenStudyId((prev) =>
                      prev === study.id ? null : study.id
                    );
                  }}
                  aria-expanded={isOpen}
                  aria-label={`OutSystems case study: ${study.heading}`}
                  className={`group relative flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400] sm:h-7 sm:w-7 ${
                    isOpen
                      ? "scale-125 bg-slate-900 text-white"
                      : "bg-[#ff2400] text-white hover:scale-125"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="animate-pulse-ring absolute inset-0 rounded-full bg-[#ff2400]"
                  />
                  <span className="relative text-xs font-bold leading-none">
                    +
                  </span>
                </button>

                {/* Circular Red Case-Study Card — opens radially outward above center circle text */}
                {isOpen && (
                  <div
                    role="dialog"
                    aria-label={study.heading}
                    onClick={(e) => e.stopPropagation()}
                    className={`fixed bottom-24 left-1/2 z-50 flex aspect-square h-[256px] w-[256px] -translate-x-1/2 flex-col items-center justify-center rounded-full bg-[#ff2400] p-6 text-center text-white shadow-2xl ring-4 ring-white/25 sm:absolute sm:bottom-auto sm:top-1/2 sm:h-[282px] sm:w-[282px] sm:-translate-y-1/2 sm:translate-x-0 sm:p-7 ${
                      isLeftSide
                        ? "sm:right-9 sm:left-auto"
                        : "sm:left-9 sm:right-auto"
                    }`}
                  >
                    <p className="text-[11px] font-semibold tracking-wider text-white/90 uppercase">
                      With
                    </p>
                    <div className="mx-auto mt-1 mb-2 w-24">
                      <OutSystemsLogo variant="white" />
                    </div>
                    <h3 className="text-base font-bold leading-snug sm:text-[17px]">
                      {study.heading}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/95">
                      {study.beforeText}
                      <a
                        href={study.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline underline-offset-2 hover:text-black"
                      >
                        {study.linkText}
                      </a>
                      {study.afterText}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right-side Month Progress Rail */}
      <nav
        aria-label="Timeline months"
        className="fixed top-0 right-0 z-30 hidden h-screen w-28 flex-col items-end justify-center border-l border-slate-200/90 bg-white/95 pr-2.5 pl-2 backdrop-blur-md md:flex"
      >
        <span className="w-full py-3 pr-2 text-right text-xs font-bold tracking-wide text-slate-700">
          2021
        </span>

        <div className="relative my-2 h-[60vh] w-full">
          {/* Vertical track line aligned on the right-hand side */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-4 bottom-2.5 w-[1.5px] translate-x-1/2 bg-slate-200"
          />
          <div
            ref={lineFillRef}
            aria-hidden="true"
            style={{ transformOrigin: "top", transform: "scaleY(0)" }}
            className="pointer-events-none absolute top-2.5 right-4 bottom-2.5 w-[2px] translate-x-1/2 bg-[#ff2400]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-4 bottom-2.5 translate-x-1/2"
          >
            <span
              ref={moveDotRef}
              style={{ top: "0%" }}
              className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff2400] ring-4 ring-[#ff2400]/20"
            />
          </div>

          <ul className="relative z-10 flex h-full w-full flex-col justify-between">
            {MONTH_TICKS.map((label, idx) => {
              const isActive = idx === activeMonthIndex;
              const isPassed = idx <= activeMonthIndex;
              return (
                <li
                  key={`${label}-${idx}`}
                  className="relative flex h-5 items-center"
                >
                  <button
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      jumpToMonth(idx);
                    }}
                    className="group relative flex h-full w-full items-center justify-end rounded pr-8 focus-visible:outline-2 focus-visible:outline-[#ff2400]"
                  >
                    <span
                      ref={(el) => {
                        monthLabelRefs.current[idx] = el;
                      }}
                      className={`inline-block origin-right text-right text-xs leading-none transition-colors duration-300 ${
                        isActive
                          ? "font-bold text-[#ff2400]"
                          : isPassed
                            ? "font-semibold text-[#ff2400]/75 group-hover:text-[#ff2400]"
                            : "font-medium text-slate-400 group-hover:text-slate-800"
                      }`}
                    >
                      {label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 translate-x-1/2 rounded-full transition-all duration-300 ease-out ${
                        isActive
                          ? "h-2.5 w-2.5 scale-110 bg-[#ff2400] ring-3 ring-[#ff2400]/25"
                          : isPassed
                            ? "h-2 w-2 bg-[#ff2400]"
                            : "h-1.5 w-1.5 bg-slate-300 group-hover:scale-125 group-hover:bg-slate-600"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <span className="w-full py-3 pr-2 text-right text-xs font-bold tracking-wide text-slate-700">
          2020
        </span>
      </nav>

      {/* Bottom Accessible Category Tabs */}
      <div className="fixed right-0 bottom-5 left-0 z-30 flex justify-center px-4 md:bottom-8">
        <div
          role="tablist"
          aria-label="Compare timeline categories"
          onClick={(e) => e.stopPropagation()}
          className="relative flex w-full max-w-xl items-center rounded-full border border-slate-200/80 bg-slate-100/95 p-1 shadow-lg backdrop-blur-md"
        >
          <span
            ref={sliderPillRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-sm"
          />

          {CATEGORIES.map((cat, idx) => {
            const isSelected = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative z-10 flex-1 rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400] sm:text-sm ${
                  isSelected
                    ? "text-slate-900"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span className="hidden sm:inline">{cat.label}</span>
                <span className="sm:hidden">{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scroll & Keyboard Hint (desktop bottom-left) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-7 left-7 z-20 hidden flex-col gap-2 transition-opacity duration-500 lg:flex ${
          hasScrolled ? "opacity-25" : "opacity-85"
        }`}
      >
        <div className="flex items-center gap-3">
          <img
            src="/images/OS_Nav Symbols_Scroll.svg"
            alt=""
            className="h-9 w-9 object-contain"
          />
          <span className="text-xs font-semibold text-slate-500">Scroll</span>
        </div>
        <div className="flex items-center gap-3">
          <img
            src="/images/OS_Nav Symbols_Keyboard.svg"
            alt=""
            className="h-9 w-9 object-contain"
          />
          <span className="text-xs font-semibold text-slate-500">Keyboard</span>
        </div>
      </div>
    </section>
  );
}
