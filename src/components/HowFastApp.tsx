"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CATEGORIES, CategoryId } from "@/data/timeline";
import { OutSystemsLogo } from "./OutSystemsLogo";
import { HeroImageCollage } from "./HeroImageCollage";
import { Preloader } from "./Preloader";
import { PortalTransition } from "./PortalTransition";
import { ThreeTunnelScene } from "./ThreeTunnelScene";
import { TopBar } from "./TopBar";
import { TimelineExperience } from "./TimelineExperience";
import { FooterSection } from "./FooterSection";

gsap.registerPlugin(ScrollTrigger);

export function HowFastApp() {
  const [revealReady, setRevealReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [view, setView] = useState<"hero" | "timeline" | "footer">("hero");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("memes");
  const [resetToken, setResetToken] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [portalActive, setPortalActive] = useState(false);

  const pendingCategoryRef = useRef<CategoryId | null>(null);
  const progressRef = useRef(0);
  const heroScrollRef = useRef(0);
  const heroMainRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLElement>(null);
  const categorySectionRef = useRef<HTMLElement>(null);
  const layerRed1Ref = useRef<HTMLDivElement>(null);
  const layerRed2Ref = useRef<HTMLDivElement>(null);
  const layerBlackRef = useRef<HTMLDivElement>(null);
  const sectionTitleRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Ensure initial scroll starts cleanly at top and detect prefers-reduced-motion
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, behavior: "auto" });

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Prepare hero elements before reveal so there is zero flash or position jump
  useEffect(() => {
    if (view !== "hero") return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(".hero-stagger", { opacity: 1, y: 0 });
        return;
      }

      if (!revealReady) {
        gsap.set(".hero-stagger", { opacity: 0, y: 24 });
      } else {
        gsap.fromTo(
          ".hero-stagger",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }
    }, heroMainRef);

    return () => ctx.revert();
  }, [view, revealReady, reducedMotion]);

  // Second section: full-opacity curved red & black arches + directional card choreography
  useEffect(() => {
    if (view !== "hero") return;
    heroScrollRef.current = 0;

    const ctx = gsap.context(() => {
      const section = categorySectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "top top",
        scrub: true,
        onUpdate: (self) => {
          heroScrollRef.current = self.progress;
        },
      });

      if (reducedMotion) {
        gsap.set(
          [layerRed1Ref.current, layerRed2Ref.current, layerBlackRef.current],
          { yPercent: 0 }
        );
        gsap.set(sectionTitleRef.current, { opacity: 1, y: 0 });
        gsap.set(cardRefs.current.filter(Boolean), {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
        });
        return;
      }

      // Parallax lift on Hero content as Section 2 sweeps upward (0:00:01-0:00:03)
      if (heroContentRef.current && !reducedMotion) {
        gsap.fromTo(
          heroContentRef.current,
          { y: 0, opacity: 1, scale: 1 },
          {
            y: -90,
            opacity: 0.12,
            scale: 0.96,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top 25%",
              scrub: 0.55,
            },
          }
        );
      }

      // Sweep both full-opacity red arches upward ahead of the black dome (0:00:02-0:00:04)
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: 0.65,
          },
        })
        .fromTo(
          layerRed1Ref.current,
          { yPercent: 6 },
          { yPercent: -32, ease: "none", force3D: true },
          0
        )
        .fromTo(
          layerRed2Ref.current,
          { yPercent: 4 },
          { yPercent: -22, ease: "none", force3D: true },
          0
        )
        .fromTo(
          layerBlackRef.current,
          { yPercent: 0 },
          { yPercent: -10, ease: "none", force3D: true },
          0
        );

      const [card0, card1, card2] = cardRefs.current;
      const cardsTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 56%",
          end: "top 18%",
          toggleActions: "play none none reverse",
        },
      });

      if (sectionTitleRef.current) {
        cardsTl.fromTo(
          sectionTitleRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
          0
        );
      }

      if (card0) {
        cardsTl.fromTo(
          card0,
          { x: -64, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
          0.12
        );
      }
      if (card1) {
        cardsTl.fromTo(
          card1,
          { y: 48, scale: 0.9, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.75, ease: "power3.out" },
          0.18
        );
      }
      if (card2) {
        cardsTl.fromTo(
          card2,
          { x: 64, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
          0.12
        );
      }

      ScrollTrigger.refresh();
    }, heroMainRef);

    return () => ctx.revert();
  }, [view, reducedMotion]);

  const handleRevealReady = useCallback(() => {
    setRevealReady(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleSelectCard = useCallback(
    (id: CategoryId) => {
      if (portalActive) return;
      pendingCategoryRef.current = id;
      if (reducedMotion) {
        setActiveCategory(id);
        setView("timeline");
        setResetToken((n) => n + 1);
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      setPortalActive(true);
    },
    [portalActive, reducedMotion]
  );

  const handlePortalMidpoint = useCallback(() => {
    const targetId = pendingCategoryRef.current;
    if (targetId) {
      setActiveCategory(targetId);
    }
    setView("timeline");
    setResetToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handlePortalComplete = useCallback(() => {
    setPortalActive(false);
    pendingCategoryRef.current = null;
  }, []);

  const handleReachFooter = useCallback(() => {
    setView("footer");
  }, []);

  const handleBackToTimeline = useCallback(() => {
    setView("timeline");
    setResetToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handleReturnToStart = useCallback(() => {
    progressRef.current = 0;
    heroScrollRef.current = 0;
    setView("hero");
    setResetToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const scrollToCategories = () => {
    categorySectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const activeCategoryConfig =
    CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[0];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {!preloaderDone && (
        <Preloader
          reducedMotion={reducedMotion}
          onRevealReady={handleRevealReady}
          onComplete={handlePreloaderComplete}
        />
      )}

      <PortalTransition
        active={portalActive}
        reducedMotion={reducedMotion}
        onMidpoint={handlePortalMidpoint}
        onComplete={handlePortalComplete}
      />

      {/* Real-time Three.js 3D Rings & Particle Tunnel (timeline & footer views only; hero uses timeline collage without orbits) */}
      {view !== "hero" && (
        <ThreeTunnelScene
          mode={view}
          progressRef={progressRef}
          heroScrollRef={heroScrollRef}
          accentColor={activeCategoryConfig.accentColor}
          reducedMotion={reducedMotion}
        />
      )}

      <TopBar
        visible={view === "timeline"}
        onReturnToStart={handleReturnToStart}
      />

      {/* Hero + Category Selector View */}
      {view === "hero" && (
        <main ref={heroMainRef} className="relative z-10">
          {/* Section 1: Hero */}
          <section
            ref={heroContentRef}
            className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-6 py-16 text-center"
          >
            {/* Central overlapping timeline image collage (pre-decodes during loader, animates immediately after) */}
            <HeroImageCollage
              preload={view === "hero"}
              active={view === "hero" && preloaderDone}
              reducedMotion={reducedMotion}
            />

            <div className="relative z-20 flex flex-col items-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.84)_0%,rgba(255,255,255,0.62)_48%,rgba(255,255,255,0)_76%)] px-6 py-8 sm:px-14 sm:py-10">
              <div className="hero-stagger mb-10 w-56 drop-shadow-[0_2px_14px_rgba(255,255,255,0.95)] sm:mb-12 sm:w-80 md:w-[362px]">
                <OutSystemsLogo variant="dark" />
              </div>

              <div className="mx-auto max-w-4xl [text-shadow:0_2px_18px_rgba(255,255,255,0.98),0_0_8px_rgba(255,255,255,0.92)]">
                <h1 className="hero-stagger text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                  The world moves fast. <br className="hidden sm:inline" />
                  Your app development should move faster.
                </h1>

                <p className="hero-stagger mx-auto mt-6 max-w-2xl text-lg font-medium leading-relaxed text-slate-700 sm:text-2xl">
                  Explore some of what you might’ve missed this year while you had
                  your head down coding.
                </p>
              </div>

              <button
                type="button"
                onClick={scrollToCategories}
                aria-label="Scroll to choose a comparison category"
                className="hero-stagger animate-float-slow mt-12 flex h-14 w-14 items-center justify-center rounded-full bg-[#ff2400] text-white shadow-xl shadow-[#ff2400]/30 transition hover:bg-[#bb1f00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2400]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-none stroke-current stroke-[2.5]"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 5v14m0 0l-6-6m6 6l6-6"
                  />
                </svg>
              </button>
            </div>
          </section>

          {/* Section 2: Full-opacity Red Circle Arches + Black Dome + Category Choice */}
          <section
            ref={categorySectionRef}
            id="compare-categories"
            className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip pt-44 pb-24 sm:pt-56"
          >
            {/* First Red Circle Arch — original #f03c17 color at 100% opacity */}
            <div
              ref={layerRed1Ref}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-4 bottom-0 z-0 overflow-hidden sm:top-6"
            >
              <img
                src="/images/red_layer01.svg"
                alt=""
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Second Red Circle Arch — original #f03c17 color at 100% opacity */}
            <div
              ref={layerRed2Ref}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-10 bottom-0 z-0 overflow-hidden drop-shadow-[0_-10px_22px_rgba(0,0,0,0.28)] sm:top-14"
            >
              <img
                src="/images/red_layer02.svg"
                alt=""
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Black Dome Layer */}
            <div
              ref={layerBlackRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-0 overflow-hidden drop-shadow-[0_-12px_28px_rgba(0,0,0,0.45)] sm:top-24"
            >
              <img
                src="/images/black_layer-01.svg"
                alt=""
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Solid base fill placed after layerBlackRef cleanly masks any bottom-edge shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 bottom-0 z-0 bg-black"
            />

            {/* Category Content */}
            <div className="relative z-10 mx-auto w-full max-w-5xl px-6 pt-12">
              <h2
                ref={sectionTitleRef}
                className="text-center text-3xl font-bold tracking-tight text-white sm:text-5xl"
              >
                How do you want to compare time?
              </h2>

              <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
                {CATEGORIES.map((category, idx) => (
                  <button
                    key={category.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => handleSelectCard(category.id)}
                    className="group flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#ff2400]"
                  >
                    <div className="relative h-52 w-52 overflow-hidden rounded-full bg-black ring-2 ring-white/15 transition-all duration-500 group-hover:scale-110 group-hover:ring-[#ff2400] sm:h-56 sm:w-56">
                      <img
                        src={category.image}
                        alt={category.label}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[#ff2400]/0 transition-colors duration-300 group-hover:bg-[#ff2400]/25" />
                    </div>

                    <h3 className="mt-6 text-xl font-bold text-white transition-colors group-hover:text-[#ff2400] sm:text-2xl">
                      {category.label}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-400">
                      {category.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Interactive 3D Timeline View */}
      {view === "timeline" && (
        <main className="relative z-10">
          <TimelineExperience
            activeCategory={activeCategory}
            onSelectCategory={(id) => {
              setActiveCategory(id);
              setResetToken((n) => n + 1);
            }}
            onReachFooter={handleReachFooter}
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            resetToken={resetToken}
          />
        </main>
      )}

      {/* Last 2 Sections: Finale & Report CTA */}
      <FooterSection
        active={view === "footer"}
        reducedMotion={reducedMotion}
        onBackToTimeline={handleBackToTimeline}
        onReturnToStart={handleReturnToStart}
      />
    </div>
  );
}
