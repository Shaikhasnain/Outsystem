"use client";

import React, { useEffect, useState } from "react";
import { OutSystemsLogo } from "./OutSystemsLogo";
import { SHARE_META } from "@/data/timeline";

interface TopBarProps {
  visible: boolean;
  onReturnToStart: () => void;
}

export function TopBar({ visible, onReturnToStart }: TopBarProps) {
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [barCollapsed, setBarCollapsed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShareOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!visible) {
      setShareOpen(false);
      setMobileMenuOpen(false);
      setBarCollapsed(false);
    }
  }, [visible]);

  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    SHARE_META.summary
  )}&url=${encodeURIComponent(SHARE_META.url)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    SHARE_META.url
  )}`;
  const linkedInHref = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
    SHARE_META.url
  )}&title=OutSystems&summary=${encodeURIComponent(
    SHARE_META.summary
  )}&source=OutSystems`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-transform duration-500 ease-out ${
          visible && !barCollapsed ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-3.5 shadow-sm backdrop-blur-md transition-colors duration-300 sm:px-8 ${
            mobileMenuOpen ? "bg-black text-white" : "bg-white/95 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onReturnToStart}
              aria-label="Return to start"
              className="block w-36 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2400] sm:w-48"
            >
              <OutSystemsLogo variant={mobileMenuOpen ? "white" : "dark"} />
            </button>
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-6 md:flex">
            <div
              className={`flex items-center gap-2 transition-all duration-300 ${
                shareOpen ? "opacity-100 translate-x-0" : "pointer-events-none opacity-0 translate-x-4"
              }`}
              aria-hidden={!shareOpen}
            >
              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X (Twitter)"
                tabIndex={shareOpen ? 0 : -1}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-[#ff2400]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Facebook"
                tabIndex={shareOpen ? 0 : -1}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-[#ff2400]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
                </svg>
              </a>
              <a
                href={linkedInHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                tabIndex={shareOpen ? 0 : -1}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-[#ff2400]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>
            </div>

            {!shareOpen && (
              <a
                href={SHARE_META.reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-[#ff2400] px-4 py-2 text-center text-xs font-semibold leading-tight text-white transition hover:bg-[#bb1f00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
              >
                Download the Speed of Change report
              </a>
            )}

            <button
              type="button"
              onClick={() => setShareOpen((prev) => !prev)}
              aria-expanded={shareOpen}
              aria-label={shareOpen ? "Close share links" : "Open share links"}
              className={`rounded-full p-2 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400] ${
                shareOpen ? "text-[#ff2400]" : "text-slate-500"
              }`}
            >
              <svg viewBox="0 0 22 21" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M4.89,10.1a4,4,0,1,0,3,4.79l7.3,1.43a3.49,3.49,0,1,0,.61-1.06L8,13.73a4,4,0,0,0-.38-1.45l5.59-5.53A3.5,3.5,0,1,0,14.49,0V0a3.5,3.5,0,0,0-2.42,6L6.85,11.2A4,4,0,0,0,4.89,10.1Z" />
              </svg>
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400]"
          >
            <span
              className={`h-0.5 w-6 rounded transition-transform duration-300 ${
                mobileMenuOpen ? "translate-y-2 rotate-45 bg-white" : "bg-slate-900"
              }`}
            />
            <span
              className={`h-0.5 w-6 rounded transition-opacity duration-300 ${
                mobileMenuOpen ? "opacity-0 bg-white" : "bg-slate-900"
              }`}
            />
            <span
              className={`h-0.5 w-6 rounded transition-transform duration-300 ${
                mobileMenuOpen ? "-translate-y-2 -rotate-45 bg-white" : "bg-slate-900"
              }`}
            />
          </button>
        </div>
      </header>

      {/* Floating corner button to toggle top bar when collapsed */}
      {visible && (
        <button
          type="button"
          onClick={() => setBarCollapsed((prev) => !prev)}
          aria-label={barCollapsed ? "Show navigation bar" : "Minimize navigation bar"}
          className={`fixed left-6 z-40 hidden h-11 w-11 items-center justify-center rounded-full bg-[#ff2400] text-white shadow-lg transition-all duration-300 hover:bg-[#bb1f00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2400] md:flex ${
            barCollapsed ? "top-5 opacity-100" : "top-20 opacity-85 hover:opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 fill-none stroke-current stroke-2 transition-transform ${
              barCollapsed ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}

      {/* Mobile full-screen drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-40 flex flex-col justify-center bg-black px-8 pt-20 text-white md:hidden"
        >
          <p className="text-3xl font-bold leading-tight">
            The world moves fast. Your app development should move faster.
          </p>
          <p className="mt-4 text-base text-slate-300">
            Explore some of what you might’ve missed this year while you had your head down coding.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={SHARE_META.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#ff2400] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#bb1f00]"
            >
              Download Report
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReturnToStart();
              }}
              className="rounded-md border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-white"
            >
              Return to Start
            </button>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Share
            </span>
            <a
              href={twitterHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X (Twitter)"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ff2400]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ff2400]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
              </svg>
            </a>
            <a
              href={linkedInHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ff2400]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </>
  );
}

