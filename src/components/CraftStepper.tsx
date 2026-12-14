"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CRAFT_STEPS } from "@/data/pizzas";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(ScrollTrigger);

export function CraftStepper() {
  const [activeStep, setActiveStep] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const { setStoryIsUnderHeader } = useCart();

  const sectionRef = useRef<HTMLElement | null>(null);

  // Adaptive glassy header tone when Our Story is behind the top header
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const handleScrollCheck = () => {
      const rect = el.getBoundingClientRect();
      const underHeader = rect.top <= 72 && rect.bottom >= 72;
      setStoryIsUnderHeader(underHeader);
    };

    handleScrollCheck();
    window.addEventListener("scroll", handleScrollCheck, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScrollCheck);
      setStoryIsUnderHeader(false);
    };
  }, [setStoryIsUnderHeader]);

  // Scroll-linked progression through 01 -> 04
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const total = CRAFT_STEPS.length;
        const scaled = Math.min(total - 0.001, Math.max(0, self.progress * total));
        const idx = Math.floor(scaled);
        const localProgress = scaled - idx;
        setActiveStep(idx);
        setStepProgress(localProgress);
      },
    });

    return () => st.kill();
  }, []);

  const current = CRAFT_STEPS[activeStep];

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Our Story and Craft"
      className="relative bg-[#F7F4EF] text-[#141210] lg:min-h-[250vh]"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-[100dvh] flex items-center py-24 lg:py-28">
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8">
          {/* Editorial Top Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#141210]/12 mb-10 lg:mb-12">
            <div>
              <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C8102E] mb-2">
                OUR CRAFT &amp; ORIGIN
              </span>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.9] tracking-tight">
                GOOD PIZZA TAKES GOOD THINGS.
              </h2>
            </div>

            <div className="font-display text-3xl sm:text-4xl leading-none tabular-nums shrink-0">
              <span>{current.number}</span>
              <span className="text-[#141210]/30"> / 04</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: 4 Interactive/Scroll-Linked Steps */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              {CRAFT_STEPS.map((step, idx) => {
                const isActive = idx === activeStep;
                const isCompleted = idx < activeStep;
                const barScale = isCompleted
                  ? 1
                  : isActive
                  ? Math.max(0.18, stepProgress)
                  : 0;

                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => {
                      setActiveStep(idx);
                      setStepProgress(1);
                    }}
                    aria-expanded={isActive}
                    className={`group text-left rounded-2xl px-5 py-4 transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "bg-white shadow-[0_14px_30px_-14px_rgba(20,18,16,0.16)]"
                        : "bg-transparent hover:bg-[#141210]/5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`font-display text-lg tabular-nums ${
                            isActive ? "text-[#C8102E]" : "text-[#141210]/45"
                          }`}
                        >
                          {step.number}
                        </span>
                        <span className="font-display text-xl sm:text-2xl uppercase tracking-tight">
                          {step.title}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#141210]/55 hidden sm:inline">
                        {step.origin}
                      </span>
                    </div>

                    {/* Horizontal GPU ScaleX Progress Bar */}
                    <div className="mt-3 h-[3px] w-full rounded-full bg-[#141210]/10 overflow-hidden">
                      <div
                        style={{ transform: `scaleX(${barScale})` }}
                        className="h-full w-full origin-left bg-[#C8102E] transition-transform duration-200 ease-out"
                      />
                    </div>

                    {/* Active Detail Copy */}
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className="mt-3.5"
                      >
                        <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#141210]/65 mb-1">
                          {step.subtitle}
                        </p>
                        <p className="text-sm text-[#141210]/78 leading-relaxed">
                          {step.detail}
                        </p>
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Column: Revolving Ingredient Visual */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-[min(82vw,360px)] sm:w-[420px] aspect-square flex items-center justify-center">
                {/* Editorial Subtle Circular Halo */}
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-full border border-[#141210]/10 bg-[#ECE6DC]/65"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-10 rounded-full border border-dashed border-[#141210]/15 animate-ambient-spin"
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.number}
                    initial={{ opacity: 0, scale: 0.78, rotate: -65 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.78, rotate: 65 }}
                    transition={{
                      type: "spring",
                      stiffness: 140,
                      damping: 18,
                    }}
                    className="relative z-10 w-[82%] h-[82%] flex items-center justify-center"
                  >
                    <img
                      src={current.image}
                      alt={current.imageAlt}
                      width={720}
                      height={720}
                      className="w-full h-full object-contain drop-shadow-[0_24px_28px_rgba(20,18,16,0.22)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
