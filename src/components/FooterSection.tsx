"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OutSystemsLogo } from "./OutSystemsLogo";
import { SHARE_META } from "@/data/timeline";

gsap.registerPlugin(ScrollTrigger);

interface FooterSectionProps {
  active: boolean;
  reducedMotion: boolean;
  onBackToTimeline: () => void;
  onReturnToStart: () => void;
}

type ShareNetwork = "twitter" | "facebook" | "linkedin";

export function FooterSection({
  active,
  reducedMotion,
  onBackToTimeline,
  onReturnToStart,
}: FooterSectionProps) {
  const [activeShare, setActiveShare] = useState<ShareNetwork | null>(null);
  const [copied, setCopied] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const introTextRef = useRef<HTMLParagraphElement>(null);
  const ctaSectionRef = useRef<HTMLElement>(null);
  const ctaContentRef = useRef<HTMLDivElement>(null);
  const layerRed1Ref = useRef<HTMLDivElement>(null);
  const layerRed2Ref = useRef<HTMLDivElement>(null);
  const layerWhiteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      setActiveShare(null);
      return;
    }

    const scroller = containerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ top: 0, behavior: "auto" });

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set([introTextRef.current, ctaContentRef.current], {
          opacity: 1,
          y: 0,
        });
        gsap.set(
          [layerRed1Ref.current, layerRed2Ref.current, layerWhiteRef.current],
          { yPercent: 0 }
        );
        return;
      }

      if (introTextRef.current) {
        gsap.fromTo(
          introTextRef.current,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", delay: 0.15 }
        );
      }

      if (ctaSectionRef.current) {
        gsap
          .timeline({
            scrollTrigger: {
              scroller,
              trigger: ctaSectionRef.current,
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
            layerWhiteRef.current,
            { yPercent: 0 },
            { yPercent: -10, ease: "none", force3D: true },
            0
          );

        if (ctaContentRef.current) {
          gsap.fromTo(
            ctaContentRef.current.querySelectorAll(".footer-cta-anim"),
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.09,
              ease: "power3.out",
              scrollTrigger: {
                scroller,
                trigger: ctaSectionRef.current,
                start: "top 68%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      }

      ScrollTrigger.refresh();
    }, containerRef);

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 740);

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [active, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveShare(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const shareLinks: Record<ShareNetwork, { label: string; href: string }> = {
    twitter: {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        SHARE_META.summary
      )}&url=${encodeURIComponent(SHARE_META.url)}`,
    },
    facebook: {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        SHARE_META.url
      )}`,
    },
    linkedin: {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
        SHARE_META.url
      )}&title=OutSystems&summary=${encodeURIComponent(
        SHARE_META.summary
      )}&source=OutSystems`,
    },
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(SHARE_META.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const scrollToFinalCta = (e: React.MouseEvent) => {
    e.stopPropagation();
    ctaSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div
      ref={containerRef}
      onClick={() => setActiveShare(null)}
      aria-hidden={!active}
      inert={!active}
      className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden transition-all duration-700 ease-out ${
        active
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      {/* Second-to-Last Section: Dark Reflection Banner */}
      <section className="relative flex min-h-screen flex-col items-center justify-between bg-gradient-to-b from-black/85 via-black/95 to-black px-6 py-14 text-center text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff2400]/10 blur-3xl"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onBackToTimeline();
          }}
          className="relative z-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-[#ff2400] hover:bg-[#ff2400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
        >
          <span aria-hidden="true">↑</span> Back to Timeline
        </button>

        <div className="relative z-10 mx-auto max-w-4xl py-12">
          <p
            ref={introTextRef}
            className="text-3xl font-bold leading-[1.2] tracking-tight sm:text-5xl md:text-[52px]"
          >
            Before you know it, you’ve been coding for over a year. Think of what
            you could’ve achieved in that time by building with{" "}
            <span className="text-[#fe2f0d]">OutSystems</span>.
          </p>
        </div>

        <div className="relative z-10 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={scrollToFinalCta}
            aria-label="Scroll to report download and share section"
            className="animate-float-slow flex h-12 w-12 items-center justify-center rounded-full bg-[#ff2400] text-white shadow-lg shadow-[#ff2400]/30 transition hover:bg-[#bb1f00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2400]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-current stroke-[2.5]"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v14m0 0l-6-6m6 6l6-6"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReturnToStart();
            }}
            className="text-xs font-semibold tracking-wider text-slate-400 uppercase transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2400]"
          >
            Return to Start
          </button>
        </div>
      </section>

      {/* Final Section: Full-opacity Red Arches + White Dome + Report CTA & Share */}
      <footer
        ref={ctaSectionRef}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip bg-black px-6 pt-32 pb-12 text-center text-slate-900 sm:pt-44 sm:pb-14"
      >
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

        <div
          ref={layerWhiteRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-0 overflow-hidden drop-shadow-[0_-12px_28px_rgba(0,0,0,0.28)] sm:top-24"
        >
          <img
            src="/images/white_base-01-01.svg"
            alt=""
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Lower white overlay after layerWhiteRef masks its bottom-edge drop-shadow when shifted upward */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 bottom-0 z-0 bg-white"
        />

        <div
          ref={ctaContentRef}
          className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center pt-6 sm:pt-8"
        >
          <div className="footer-cta-anim mb-6 w-52 sm:mb-7 sm:w-64">
            <OutSystemsLogo variant="dark" />
          </div>

          <p className="footer-cta-anim text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl md:text-[50px]">
            Don’t let the world pass <br className="hidden sm:inline" />
            your app project by.
          </p>

          <p className="footer-cta-anim mt-4 max-w-xl text-base font-medium text-slate-600 sm:text-xl">
            Keep up by reading our report ‘The Speed of Change: How Fast Are You?’
          </p>

          <a
            href={SHARE_META.reportUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="footer-cta-anim mt-7 inline-flex items-center justify-center rounded-md bg-[#ff2400] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-[#ff2400]/25 transition hover:bg-[#bb1f00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
          >
            Download Report
          </a>

          {/* Social Share Row */}
          <div className="footer-cta-anim relative mt-8 flex flex-col items-center">
            <p className="text-base font-semibold text-slate-700">Share</p>

            <div className="relative mt-3 flex flex-wrap items-center justify-center gap-3.5">
              {(["twitter", "facebook", "linkedin"] as ShareNetwork[]).map(
                (network) => {
                  const isOpen = activeShare === network;
                  return (
                    <div key={network} className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveShare((prev) =>
                            prev === network ? null : network
                          );
                        }}
                        aria-expanded={isOpen}
                        aria-label={`Preview ${shareLinks[network].label}`}
                        className={`flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400] ${
                          isOpen
                            ? "scale-110 bg-[#ff2400] text-white"
                            : "bg-slate-900 text-white hover:bg-[#ff2400]"
                        }`}
                      >
                        {network === "twitter" && (
                          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                          </svg>
                        )}
                        {network === "facebook" && (
                          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                            <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
                          </svg>
                        )}
                        {network === "linkedin" && (
                          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                          </svg>
                        )}
                      </button>

                      {isOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="fixed bottom-24 left-1/2 z-50 w-72 -translate-x-1/2 overflow-hidden rounded-2xl border-2 border-[#ff2400] bg-white text-left shadow-2xl sm:absolute sm:bottom-14"
                        >
                          <img
                            src={SHARE_META.image}
                            alt="How Fast Are You share preview"
                            className="h-32 w-full object-cover"
                          />
                          <div className="border-t border-slate-200 p-4 text-center">
                            <p className="text-xs font-semibold text-slate-600">
                              {shareLinks[network].label}
                            </p>
                            <a
                              href={shareLinks[network].href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2.5 inline-block rounded-lg bg-[#ff2400] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#bb1f00]"
                            >
                              Click here to share
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#ff2400] hover:text-[#ff2400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
              >
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
          </div>

          <div className="footer-cta-anim mt-7">
            <p className="text-base text-slate-600">
              Learn more on how to build applications fast, right and for the future.
            </p>
            <a
              href={SHARE_META.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-1.5 inline-block font-semibold text-[#ff2400] underline decoration-[#ff2400]/40 underline-offset-4 transition hover:text-[#bb1f00]"
            >
              Request a demo
            </a>
          </div>

          <div className="footer-cta-anim mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBackToTimeline();
              }}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#ff2400] hover:text-[#ff2400]"
            >
              Back to Timeline
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReturnToStart();
              }}
              className="rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff2400]"
            >
              Return to Start
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
