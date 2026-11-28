"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { trackCtaClicked } from "@/lib/tracking";
import { NetworkFooter } from "@/components/NetworkFooter";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [instant, setInstant] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // No observer support → never leave content hidden.
    if (typeof IntersectionObserver === "undefined") {
      setInstant(true);
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // The entrance animation is for content that scrolls in from below.
          // If the element is ALREADY well inside the viewport when first
          // observed — initial paint, an anchor jump, any programmatic
          // scroll — animating it means a beat of half-faded page, which
          // reads as broken (2026-08-20 design review caught exactly that on
          // fold 2, the contact form, and the hero CTA). Reveal instantly.
          if (entry.boundingClientRect.top < window.innerHeight * 0.8) {
            setInstant(true);
          }
          setVisible(true);
          obs.disconnect();
        }
      },
      // rootMargin starts the reveal ~15% of a viewport early, so naturally
      // scrolled-to content is finished by the time it is readable.
      { threshold: Math.min(threshold, 0.1), rootMargin: "0px 0px 15% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible, instant };
}

/* Site logo: the speech-bubble glyph used in the browser favicon.
 * `behavior` toggles motion personas — geometry stays in sync with /public/glyph.svg
 * for static and header/hero personas; "success" softens brows + flips the frown
 * to a gentle smile to read as relief. CSS keyframes live in globals.css under
 * `.wordmark-glyph--*` and respect prefers-reduced-motion. */
export function Wordmark({
  size = "md",
  color = "ink",
  behavior = "static",
}: {
  size?: "sm" | "md" | "lg";
  color?: "ink" | "paper";
  behavior?: "static" | "header" | "hero" | "success";
}) {
  const glyphSize = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10 md:h-12 md:w-12",
  } as const;
  const bubbleFill = color === "paper" ? "#faf6ef" : "#2d4a3e";
  const accent = "#c08a3e";

  const relieved = behavior === "success";
  const browLeft = relieved ? "M13.5 18 L20 19" : "M13.5 16 L20 20";
  const browRight = relieved ? "M34.5 18 L28 19" : "M34.5 16 L28 20";
  const mouth = relieved
    ? "M18.5 30 Q24 33.5 29.5 30"
    : "M18.5 32 Q24 28 29.5 32";
  const eyeRadius = relieved ? 2 : 1.8;

  return (
    <span className={`wordmark-glyph wordmark-glyph--${behavior} inline-flex items-center`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={glyphSize[size]}
        aria-hidden="true"
      >
        <path
          className="wm-bubble"
          d="M24 5.5c10.493 0 19 7.387 19 16.5 0 9.113-8.507 16.5-19 16.5-1.866 0-3.668-.234-5.372-.67L9.6 42.5l2.658-8.02C8.136 31.44 5 26.98 5 22 5 12.887 13.507 5.5 24 5.5Z"
          fill={bubbleFill}
        />
        <path className="wm-brow wm-brow--l" d={browLeft} stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        <path className="wm-brow wm-brow--r" d={browRight} stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        <circle className="wm-eye wm-eye--l" cx="18" cy="24" r={eyeRadius} fill={accent} />
        <circle className="wm-eye wm-eye--r" cx="30" cy="24" r={eyeRadius} fill={accent} />
        <path
          className="wm-mouth"
          d={mouth}
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </span>
  );
}

export function Header({ chatPublic = false }: { chatPublic?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? // Fully opaque once scrolled. The old bg-paper/85 translucency let
            // mid-page content ghost through the bar — over the dark contact
            // panel it read as a broken duplicate band painting over the form
            // (2026-08-20 design review, footer-1920).
            "header-blur bg-bg border-b border-rule shadow-[0_1px_0_rgba(38,48,43,0.04)]"
          : "bg-transparent"
      }`}
    >
      <div className="px-4 sm:px-10 lg:px-20 flex items-center justify-between gap-2 h-16 md:h-20">
        <Link href="/" className="shrink-0" aria-label="I'm Frustrated dot Org — home">
          <Logo compact />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-[0.92rem] font-medium text-sage-2">
          <Link href="/free-tools" onClick={() => trackCtaClicked("nav_free_tools")} className="hover:text-sage transition-colors duration-300">
            Free tools
          </Link>
          <Link href="/letters" onClick={() => trackCtaClicked("nav_letters")} className="hover:text-sage transition-colors duration-300">
            Letters
          </Link>
          <Link href="/how-it-works" onClick={() => trackCtaClicked("nav_how_it_works")} className="hover:text-sage transition-colors duration-300">
            How it works
          </Link>
          <Link href="/faq" onClick={() => trackCtaClicked("nav_faq")} className="hover:text-sage transition-colors duration-300">
            FAQ
          </Link>
          <Link href="/about" onClick={() => trackCtaClicked("nav_about")} className="hover:text-sage transition-colors duration-300">
            About
          </Link>
        </nav>

        {/* Phone (below sm): logo + ONE action + a menu button. Two pills plus the
            wordmark did not fit at 390 (logo ran into the chat pill, the draft-letter
            pill left the viewport; Nick 2026-11-27). sm and up keeps both pills. */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {chatPublic && (
            <Link
              href="/letter-chat"
              onClick={() => trackCtaClicked("header_write_my_letter")}
              className="mag inline-flex items-center gap-2 px-2.5 py-2 text-[0.7rem] min-[375px]:px-3.5 min-[375px]:text-[0.8rem] sm:px-5 sm:py-2.5 sm:text-[0.88rem] border border-sage/40 text-sage font-semibold rounded-full hover:bg-bg-2 transition-colors duration-300 shrink-0"
            >
              <span className="sm:hidden">Letter chat</span>
              <span className="hidden sm:inline">Write my letter</span>
            </Link>
          )}
          <Link
            href="/#contact"
            onClick={() => trackCtaClicked("header_ask_attorney")}
            className={`mag items-center gap-2 px-2.5 py-2 text-[0.7rem] min-[375px]:px-3.5 min-[375px]:text-[0.8rem] sm:px-5 sm:py-2.5 sm:text-[0.88rem] bg-sage text-bg font-semibold rounded-full hover:bg-evergreen transition-colors duration-300 shrink-0 ${
              chatPublic ? "hidden sm:inline-flex" : "inline-flex"
            }`}
          >
            Get a draft letter
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => {
              if (!menuOpen) trackCtaClicked("nav_mobile_menu");
              setMenuOpen((o) => !o);
            }}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 min-[375px]:w-10 min-[375px]:h-10 -mr-1 rounded-full text-sage hover:bg-bg-2 transition-colors duration-300 shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Menu" className="md:hidden bg-bg border-b border-rule shadow-[0_8px_24px_rgba(38,48,43,0.08)] px-4 py-2 flex flex-col text-[1rem] font-medium text-sage">
          {chatPublic && (
            <Link href="/#contact" onClick={() => { trackCtaClicked("header_ask_attorney"); setMenuOpen(false); }} className="py-3 border-b border-rule">
              Get a draft letter
            </Link>
          )}
          <Link href="/free-tools" onClick={() => { trackCtaClicked("nav_free_tools"); setMenuOpen(false); }} className="py-3 border-b border-rule">
            Free tools
          </Link>
          <Link href="/letters" onClick={() => { trackCtaClicked("nav_letters"); setMenuOpen(false); }} className="py-3 border-b border-rule">
            Letters
          </Link>
          <Link href="/how-it-works" onClick={() => { trackCtaClicked("nav_how_it_works"); setMenuOpen(false); }} className="py-3 border-b border-rule">
            How it works
          </Link>
          <Link href="/faq" onClick={() => { trackCtaClicked("nav_faq"); setMenuOpen(false); }} className="py-3 border-b border-rule">
            FAQ
          </Link>
          <Link href="/about" onClick={() => { trackCtaClicked("nav_about"); setMenuOpen(false); }} className="py-3">
            About
          </Link>
        </nav>
      )}
    </header>
  );
}

export function FadeInSection({
  children,
  className,
  threshold,
}: {
  children: ReactNode;
  className?: string;
  threshold?: number;
}) {
  const { ref, visible } = useInView(threshold);
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className ?? ""}`}
      data-visible={visible}
    >
      {children}
    </div>
  );
}

/* Hero atmosphere — oversized glyph at low opacity drifting behind the homepage hero,
 * breathes (~2.5px max) toward the cursor. Touch / no-cursor / reduced-motion = still. */
export function HeroAtmosphere() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf: number | null = null;
    let targetX = 0,
      targetY = 0,
      currentX = 0,
      currentY = 0;

    function loop() {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      const el = svgRef.current;
      if (el) {
        el.style.setProperty("--hero-cursor-x", currentX.toFixed(2) + "px");
        el.style.setProperty("--hero-cursor-y", currentY.toFixed(2) + "px");
      }
      if (
        Math.abs(targetX - currentX) > 0.05 ||
        Math.abs(targetY - currentY) > 0.05
      ) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    function onMove(e: MouseEvent) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * 2.5;
      targetY = ny * 2.5;
      if (!raf) raf = requestAnimationFrame(loop);
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hero-atmosphere" aria-hidden="true">
      <svg ref={svgRef} viewBox="0 0 48 48" fill="none">
        <path
          d="M24 5.5c10.493 0 19 7.387 19 16.5 0 9.113-8.507 16.5-19 16.5-1.866 0-3.668-.234-5.372-.67L9.6 42.5l2.658-8.02C8.136 31.44 5 26.98 5 22 5 12.887 13.507 5.5 24 5.5Z"
          fill="#2d4a3e"
          opacity="0.035"
        />
        <path d="M13.5 16 L20 20" stroke="#c08a3e" strokeWidth="2.8" strokeLinecap="round" opacity="0.07" />
        <path d="M34.5 16 L28 20" stroke="#c08a3e" strokeWidth="2.8" strokeLinecap="round" opacity="0.07" />
        <circle cx="18" cy="24" r="1.8" fill="#c08a3e" opacity="0.07" />
        <circle cx="30" cy="24" r="1.8" fill="#c08a3e" opacity="0.07" />
        <path
          d="M18.5 32 Q24 28 29.5 32"
          stroke="#c08a3e"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.07"
        />
      </svg>
    </div>
  );
}

/* ─── The Aside logo ───────────────────────────────────────────────
 * A speech bubble that draws itself on load (and on hover), with a
 * "frustrated" zig-zag inside that settles into a calm line — the brand
 * idea (agitation → resolution) in one mark. No face, no "F".
 * `color="paper"` variant is for dark (sage) surfaces. */
export function Logo({
  color = "ink",
  className = "",
  compact = false,
}: {
  color?: "ink" | "paper";
  className?: string;
  /** Header on phones: glyph and wordmark scale down below sm so the bar fits at 320. */
  compact?: boolean;
}) {
  const bubble = color === "paper" ? "#f6f3ec" : "#33453d";
  const line = color === "paper" ? "#e0a98f" : "#c8775a";
  const text = color === "paper" ? "#f6f3ec" : "#33453d";

  return (
    <span className={`logo-aside inline-flex items-center ${compact ? "gap-1.5 sm:gap-2.5" : "gap-2.5"} ${className}`}>
      <svg width="38" height="35" viewBox="0 0 44 40" fill="none" aria-hidden="true" className={`shrink-0 ${compact ? "w-[26px] h-auto sm:w-[38px]" : ""}`}>
        <path
          className="la-bubble"
          d="M6 4 H38 a4 4 0 0 1 4 4 V26 a4 4 0 0 1 -4 4 H20 l-8 7 v-7 H6 a4 4 0 0 1 -4 -4 V8 a4 4 0 0 1 4 -4 Z"
          fill="none"
          stroke={bubble}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M11 17 L16 13 L22 21 L28 13 L33 17"
          fill="none"
          stroke={line}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <animate
            attributeName="d"
            begin="0.7s"
            dur="1s"
            fill="freeze"
            calcMode="spline"
            keyTimes="0;1"
            keySplines="0.2 0.7 0.2 1"
            values="M11 17 L16 13 L22 21 L28 13 L33 17; M11 17 L16 16 L22 18 L28 16 L33 17"
          />
        </path>
      </svg>
      <span
        className={`font-disp font-bold tracking-[-0.02em] leading-none ${compact ? "text-[clamp(0.8rem,4.4vw,1.3rem)] sm:text-[1.3rem]" : "text-[1.3rem]"}`}
        style={{ color: text }}
      >
        I&rsquo;m&nbsp;Frustrated<span style={{ color: "#c8775a" }}>.org</span>
      </span>
    </span>
  );
}

/* Scroll-reveal wrapper — fades + lifts children into view once. */
export function Reveal({
  children,
  className = "",
  delay,
  threshold,
}: {
  children: ReactNode;
  className?: string;
  delay?: 1 | 2 | 3 | 4;
  threshold?: number;
}) {
  const { ref, visible, instant } = useInView(threshold ?? 0.18);
  return (
    <div
      ref={ref}
      className={`reveal ${delay ? `rd${delay}` : ""} ${visible ? "in" : ""} ${instant ? "ri" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* Shared site footer — evergreen, used on every page for consistency. */
export function SiteFooter({ chatPublic = false }: { chatPublic?: boolean } = {}) {
  return (
    <footer className="relative bg-evergreen mt-8">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Link href="/" className="inline-block"><Logo color="paper" /></Link>
            {/* The brand line and the plain-English one-liner both belong here: the
                first is the voice, the second is what a stranger who landed on a
                letter page from Google actually needs told. */}
            <p className="font-accent italic text-bg/70 text-sm mt-3">Free self-help for everyday legal problems.</p>
            <p className="text-bg/60 text-sm mt-1 max-w-xs leading-relaxed">
              Free dispute letters, guides, and self-help tools. We are not a law firm.
            </p>
          </div>
          {/* Two named groups instead of one undifferentiated row: what you can USE,
              and who we are. Legal moved out of here and into the bar below, where a
              reader looks for it. */}
          <div className="flex flex-wrap gap-x-14 gap-y-8">
            <div>
              <p className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-clay-soft">Start here</p>
              <ul className="mt-1 flex flex-col">
                {[
                  ...(chatPublic ? [{ href: "/letter-chat", label: "Write my letter (chatbot)" }] : []),
                  { href: "/letters", label: "The Letter Library" },
                  { href: "/letters/parking", label: "Parking ticket defenses" },
                  { href: "/free-tools", label: "Free tools" },
                  { href: "/#contact", label: "Get a draft letter" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-[44px] items-center text-sm text-bg/75 hover:text-clay-soft transition-colors duration-300"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-clay-soft">The site</p>
              <ul className="mt-1 flex flex-col">
                {[
                  { href: "/how-it-works", label: "How it works" },
                  { href: "/faq", label: "FAQ" },
                  { href: "/blog", label: "Blog" },
                  { href: "/about", label: "About" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-[44px] items-center text-sm text-bg/75 hover:text-clay-soft transition-colors duration-300"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="mailto:info@imfrustrated.org"
                    className="inline-flex min-h-[44px] items-center text-sm text-bg/75 hover:text-clay-soft transition-colors duration-300"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* The cross-site strip lives INSIDE this landmark. It used to be a second
            bare <footer> mounted in layout.tsx below this one, which put the whole
            network outside the footer a screen reader lands on and duplicated the
            Privacy/Terms pair two lines apart. */}
        <NetworkFooter currentDomain="imfrustrated.org" />

        <div className="mt-10 pt-7 border-t border-bg/12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-bg/60 text-xs">
            &copy; {new Date().getFullYear()} I&rsquo;m Frustrated<span className="text-clay-soft ml-0.5">.org</span>
          </p>
          <div className="flex items-center gap-6 text-xs">
            <Link href="/privacy" className="inline-flex min-h-[44px] items-center text-bg/60 hover:text-clay-soft transition-colors duration-300">Privacy</Link>
            <Link href="/terms" className="inline-flex min-h-[44px] items-center text-bg/60 hover:text-clay-soft transition-colors duration-300">Terms</Link>
            <Link href="/impact" className="inline-flex min-h-[44px] items-center text-bg/60 hover:text-clay-soft transition-colors duration-300">Impact</Link>
          </div>
        </div>
        <p className="text-bg/55 text-[0.72rem] leading-relaxed mt-4 max-w-3xl">
          I&rsquo;m Frustrated dot Org publishes free legal information and self-help tools.
          It is not a law firm and does not give legal advice. Using this site does not create
          an attorney-client relationship. For advice about your situation, contact a licensed
          attorney or your local legal aid office.
        </p>
        <p className="text-bg/55 text-[0.72rem] leading-relaxed mt-2 max-w-3xl">
          Imfrustrated.org, Inc. is a New York not-for-profit corporation.
        </p>
      </div>
    </footer>
  );
}

/* Page-level micro-interactions: magnetic buttons (.mag), tilt+spotlight
 * cards (.tool-card), cursor-reactive ambient blobs (.amb i), and the
 * single-select dispute chips (.chip). Honors reduced-motion. */
export function Interactions() {
  useEffect(() => {
    const ac = new AbortController();
    const { signal } = ac;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduce) {
      document.querySelectorAll<HTMLElement>(".mag").forEach((b) => {
        b.addEventListener("mousemove", (e: MouseEvent) => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
        }, { signal });
        b.addEventListener("mouseleave", () => { b.style.transform = ""; }, { signal });
      });

      document.querySelectorAll<HTMLElement>(".tool-card").forEach((c) => {
        c.addEventListener("mousemove", (e: MouseEvent) => {
          const r = c.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          c.style.transform = `perspective(800px) rotateY(${(px - 0.5) * 6}deg) rotateX(${(0.5 - py) * 6}deg) translateY(-4px)`;
          c.style.setProperty("--mx", px * 100 + "%");
          c.style.setProperty("--my", py * 100 + "%");
        }, { signal });
        c.addEventListener("mouseleave", () => { c.style.transform = ""; }, { signal });
      });

      const blobs = document.querySelectorAll<HTMLElement>(".amb i");
      window.addEventListener("mousemove", (e: MouseEvent) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        blobs.forEach((b, i) => {
          const f = (i + 1) * 16;
          b.style.transform = `translate(${x * f}px,${y * f}px)`;
        });
      }, { signal });
    }

    const chips = Array.from(document.querySelectorAll<HTMLElement>(".chip"));
    chips.forEach((c) =>
      c.addEventListener("click", () => {
        chips.forEach((o) => o.classList.remove("on"));
        c.classList.add("on");
      }, { signal })
    );

    return () => ac.abort();
  }, []);

  return null;
}

export function StaggeredCards({
  children,
  threshold,
}: {
  children: ReactNode[];
  threshold?: number;
}) {
  const { ref, visible } = useInView(threshold);
  return (
    <div ref={ref}>
      {children.map((child, i) => (
        <div
          key={i}
          className={`transition-all duration-500 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{
            transitionDelay: visible ? `${200 + i * 150}ms` : "0ms",
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
