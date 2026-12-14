"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";
import { HERO_FLAVORS } from "@/data/pizzas";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(ScrollTrigger);

export function FirstSliceExperience() {
  const { addItem } = useCart();
  const inferno = HERO_FLAVORS[1];

  const trackRef = useRef<HTMLElement | null>(null);
  const wholeRef = useRef<HTMLDivElement | null>(null);
  const sliceRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const cheesePullRef = useRef<SVGSVGElement | null>(null);
  const chiliParallaxRef = useRef<HTMLDivElement | null>(null);
  const basilParallaxRef = useRef<HTMLDivElement | null>(null);

  const [pullPct, setPullPct] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      if (sliceRef.current) {
        gsap.set(sliceRef.current, { x: 48, y: -42, rotation: 6, scale: 1.04 });
      }
      setPullPct(100);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.75,
          onUpdate: (self) => {
            setPullPct(Math.round(self.progress * 100));
          },
        },
      });

      tl.to(
        sliceRef.current,
        {
          x: 92,
          y: -82,
          rotation: 8,
          scale: 1.08,
          ease: "power2.out",
        },
        0
      )
        .to(
          wholeRef.current,
          {
            x: -14,
            y: 12,
            rotation: -7,
            ease: "power2.out",
          },
          0
        )
        .fromTo(
          glowRef.current,
          { opacity: 0.15, scale: 0.75 },
          { opacity: 0.95, scale: 1.18, ease: "power1.out" },
          0
        )
        .fromTo(
          cheesePullRef.current,
          { opacity: 0, scale: 0.7 },
          { opacity: 0.92, scale: 1.05, ease: "power1.out" },
          0.12
        )
        .to(
          chiliParallaxRef.current,
          {
            x: 64,
            y: -96,
            rotation: 42,
            ease: "none",
          },
          0
        )
        .to(
          basilParallaxRef.current,
          {
            x: -72,
            y: 68,
            rotation: -36,
            ease: "none",
          },
          0
        );
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={trackRef}
      aria-label="First Slice Scroll Experience"
      className="relative bg-[#0C0A09] text-[#FBF9F5] min-h-[185vh]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center">
        {/* Atmospheric Wood-Fire Radial Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 66% 52%, rgba(185, 28, 28, 0.22) 0%, rgba(12, 10, 9, 0.96) 62%)",
          }}
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Editorial Copy Left */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E6C79C] mb-4">
              900°F OAK-FIRED PULL
            </span>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.88] tracking-tight mb-5">
              THIS IS WHAT CRAVINGS LOOK LIKE.
            </h2>
            <p className="text-sm sm:text-base text-[#FBF9F5]/75 leading-relaxed max-w-md mb-7">
              Blistered honeycomb crust gives way to molten fior di latte and
              crisp cupped Calabrian pepperoni. Scroll to pull the first cut
              straight from the stone.
            </p>

            {/* Scroll Progress Indicator */}
            <div className="flex items-center gap-4 mb-7 max-w-xs">
              <div className="h-1 flex-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  style={{ transform: `scaleX(${Math.max(0.06, pullPct / 100)})` }}
                  className="h-full w-full origin-left bg-[#EF4444] transition-transform duration-75"
                />
              </div>
              <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#FBF9F5]/70 tabular-nums">
                {pullPct}% PULL
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => addItem(inferno, true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] text-[#FBF9F5] px-6 py-3.5 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#EF4444] transition-colors duration-200 active:scale-95 cursor-pointer tabular-nums"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>ORDER SPICY DIAVOLA — ${inferno.price}</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D Slice Separation Stage Right */}
          <div
            className="lg:col-span-7 relative flex items-center justify-center"
            style={{ perspective: "1200px" }}
          >
            <div className="relative w-[min(82vw,360px)] sm:w-[440px] lg:w-[500px] aspect-square">
              {/* Gap Glow */}
              <div
                ref={glowRef}
                aria-hidden="true"
                className="pointer-events-none absolute right-[8%] top-[8%] w-[58%] h-[58%] rounded-full bg-[#EF4444]/35 blur-3xl opacity-15"
              />

              {/* Subtle Melted Cheese Stretch Strands Inside Cut Gap */}
              <svg
                ref={cheesePullRef}
                viewBox="0 0 200 200"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-0"
              >
                <path
                  d="M104 96 Q128 78 144 64"
                  stroke="#FDE68A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.78"
                />
                <path
                  d="M112 100 Q140 94 162 88"
                  stroke="#F5DFBE"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.68"
                />
                <path
                  d="M102 88 Q116 64 126 44"
                  stroke="#FEF3C7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.6"
                />
              </svg>

              {/* Base Pizza Missing One Slice */}
              <div
                ref={wholeRef}
                className="absolute inset-0 will-change-transform z-10"
              >
                <img
                  src="/images/pizza-whole-cut.png"
                  alt="Wood-fired Spicy Diavola pizza base"
                  width={960}
                  height={960}
                  className="w-full h-full object-contain drop-shadow-[0_26px_40px_rgba(0,0,0,0.65)]"
                />
              </div>

              {/* Detaching First Slice */}
              <div
                ref={sliceRef}
                className="absolute inset-0 will-change-transform z-20"
              >
                <img
                  src="/images/pizza-first-slice.png"
                  alt="Pulled pizza slice detaching outward"
                  width={960}
                  height={960}
                  className="w-full h-full object-contain drop-shadow-[0_32px_36px_rgba(0,0,0,0.7)]"
                />
              </div>

              {/* Floating Chili & Basil Parallax */}
              <div
                ref={chiliParallaxRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-4 w-20 sm:w-24 z-30 will-change-transform"
              >
                <img
                  src="/images/ing-chili.png"
                  alt=""
                  width={320}
                  height={320}
                  className="w-full h-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]"
                />
              </div>

              <div
                ref={basilParallaxRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-0 w-20 sm:w-24 z-30 will-change-transform"
              >
                <img
                  src="/images/ing-basil.png"
                  alt=""
                  width={320}
                  height={320}
                  className="w-full h-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
