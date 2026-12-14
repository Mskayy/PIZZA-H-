"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";
import { SIGNATURE_PAIRS } from "@/data/pizzas";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(ScrollTrigger);

export function SplitSignatureMenu() {
  const [pairIndex, setPairIndex] = useState(0);
  const { addItem } = useCart();

  const sectionRef = useRef<HTMLElement | null>(null);
  const leftPizzaRef = useRef<HTMLDivElement | null>(null);
  const rightPizzaRef = useRef<HTMLDivElement | null>(null);

  const pair = SIGNATURE_PAIRS[pairIndex];

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (leftPizzaRef.current) {
        gsap.fromTo(
          leftPizzaRef.current,
          { rotation: -22 },
          {
            rotation: 48,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      if (rightPizzaRef.current) {
        gsap.fromTo(
          rightPizzaRef.current,
          { rotation: 22 },
          {
            rotation: -48,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="menu"
      ref={sectionRef}
      aria-label="Signature Split-Screen Menu"
      className="relative w-full overflow-hidden bg-[#121212]"
    >
      {/* Top Floating Pair Switcher */}
      <div className="relative lg:absolute lg:top-8 lg:left-1/2 lg:-translate-x-1/2 z-30 flex flex-wrap justify-center gap-1.5 bg-[#141210] lg:bg-[#141210]/90 lg:backdrop-blur-md px-3 py-2 lg:rounded-full border-b lg:border border-white/15">
        {SIGNATURE_PAIRS.map((item, idx) => {
          const active = idx === pairIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPairIndex(idx)}
              aria-pressed={active}
              className={`rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[0.15em] uppercase transition-colors duration-200 cursor-pointer ${
                active
                  ? "bg-[#FBF9F5] text-[#141210]"
                  : "text-[#FBF9F5]/70 hover:text-[#FBF9F5] hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Contrasting 2-Column Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[780px] lg:min-h-[820px]">
        {/* LEFT PANEL */}
        <div
          style={{ backgroundColor: pair.leftBg, color: pair.leftText }}
          className="relative flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-14 lg:py-24 overflow-hidden transition-colors duration-500"
        >
          <div className="relative z-20 max-w-md min-h-[250px]">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-2xl tabular-nums">
                {pair.left.index}
              </span>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase opacity-65">
                SIGNATURE SERIES
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={pair.left.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
              >
                <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.9] tracking-tight mb-4">
                  {pair.left.fullName}
                </h2>
                <p className="text-sm sm:text-base opacity-75 leading-relaxed mb-6">
                  {pair.left.description}
                </p>

                {/* Ingredient tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {pair.left.ingredients.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-current/20 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => addItem(pair.left, true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#141210] text-[#FBF9F5] px-6 py-3.5 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#C8102E] transition-colors duration-200 active:scale-95 cursor-pointer tabular-nums"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>ADD TO ORDER — ${pair.left.price}</span>
              </button>
              <span className="text-xs font-semibold opacity-60 tabular-nums">
                {pair.left.weight}
              </span>
            </div>
          </div>

          {/* Left Pizza Rotating Along Center Divider */}
          <div className="relative mt-10 lg:mt-0 lg:absolute lg:bottom-[-10%] lg:right-[-24%] w-[min(76vw,360px)] lg:w-[480px] aspect-square mx-auto pointer-events-none select-none z-10">
            <div ref={leftPizzaRef} className="w-full h-full will-change-transform">
              <AnimatePresence mode="wait">
                <motion.img
                  key={pair.left.id}
                  src={pair.left.image}
                  alt={pair.left.fullName}
                  width={960}
                  height={960}
                  initial={{ opacity: 0, scale: 0.8, rotate: -45 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.8, rotate: 45 }}
                  transition={{ type: "spring", stiffness: 130, damping: 18 }}
                  className="w-full h-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.28)]"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div
          style={{ backgroundColor: pair.rightBg, color: pair.rightText }}
          className="relative flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-14 lg:py-24 overflow-hidden transition-colors duration-500 border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="relative z-20 max-w-md lg:ml-auto lg:text-right min-h-[250px]">
            <div className="flex items-center lg:justify-end gap-3 mb-4">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase opacity-65">
                WOOD-FIRED CONTRAST
              </span>
              <span className="font-display text-2xl tabular-nums">
                {pair.right.index}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={pair.right.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
              >
                <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.9] tracking-tight mb-4">
                  {pair.right.fullName}
                </h2>
                <p className="text-sm sm:text-base opacity-78 leading-relaxed mb-6">
                  {pair.right.description}
                </p>

                <div className="flex flex-wrap lg:justify-end gap-2 mb-8">
                  {pair.right.ingredients.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/25 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center lg:justify-end gap-4">
              <span className="text-xs font-semibold opacity-60 tabular-nums">
                {pair.right.weight}
              </span>
              <button
                type="button"
                onClick={() => addItem(pair.right, true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FBF9F5] text-[#141210] px-6 py-3.5 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#E6C79C] transition-colors duration-200 active:scale-95 cursor-pointer tabular-nums"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>ADD TO ORDER — ${pair.right.price}</span>
              </button>
            </div>
          </div>

          {/* Right Pizza Rotating Along Center Divider */}
          <div className="relative mt-10 lg:mt-0 lg:absolute lg:bottom-[-10%] lg:left-[-24%] w-[min(76vw,360px)] lg:w-[480px] aspect-square mx-auto pointer-events-none select-none z-10">
            <div ref={rightPizzaRef} className="w-full h-full will-change-transform">
              <AnimatePresence mode="wait">
                <motion.img
                  key={pair.right.id}
                  src={pair.right.image}
                  alt={pair.right.fullName}
                  width={960}
                  height={960}
                  initial={{ opacity: 0, scale: 0.8, rotate: 45 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.8, rotate: -45 }}
                  transition={{ type: "spring", stiffness: 130, damping: 18 }}
                  className="w-full h-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.45)]"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
