"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ArrowUpRight } from "lucide-react";
import { CRAVING_ITEMS } from "@/data/pizzas";
import { useCart } from "@/context/CartContext";

const BURST_ANGLES = [
  { x: -165, y: -145, rotate: -32 },
  { x: 165, y: -135, rotate: 28 },
  { x: -175, y: 120, rotate: 40 },
  { x: 170, y: 130, rotate: -24 },
];

export function CravingSelector() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const { addItem } = useCart();

  const activeCraving = CRAVING_ITEMS[activeIndex];
  const pizza = activeCraving.pizza;

  const selectCraving = (idx: number) => {
    if (idx === activeIndex) return;
    setActiveIndex(idx);
    setBurstKey((prev) => prev + 1);
  };

  return (
    <section
      id="cravings"
      aria-label="What are you craving today selector"
      className="relative bg-[#C8102E] text-[#FBF9F5] py-20 sm:py-28 overflow-hidden"
    >
      {/* Subtle radial warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 75% 52%, rgba(255, 118, 92, 0.36) 0%, transparent 58%)",
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-10 sm:mb-12">
          <span className="block text-[11px] font-semibold tracking-[0.22em] uppercase text-[#FBF9F5]/80 mb-2">
            MOOD TO OVEN
          </span>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.9] tracking-tight">
            WHAT ARE YOU CRAVING TODAY?
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Large Stacked Interactive Craving List */}
          <div className="lg:col-span-6 flex flex-col">
            {CRAVING_ITEMS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => selectCraving(idx)}
                  onFocus={() => selectCraving(idx)}
                  onClick={() => selectCraving(idx)}
                  aria-pressed={isActive}
                  className={`group flex items-center justify-between py-3.5 sm:py-4 border-b border-white/20 text-left transition-opacity duration-200 cursor-pointer ${
                    isActive
                      ? "opacity-100"
                      : "opacity-55 hover:opacity-90"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-xs font-bold tracking-[0.16em] tabular-nums opacity-75">
                      0{idx + 1}
                    </span>
                    <span
                      className={`font-display text-4xl sm:text-5xl lg:text-[3.4rem] uppercase leading-[0.9] tracking-tight transition-transform duration-200 ${
                        isActive ? "translate-x-2" : "group-hover:translate-x-1"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center justify-center size-9 rounded-full border transition-colors duration-200 ${
                      isActive
                        ? "bg-[#FBF9F5] text-[#C8102E] border-[#FBF9F5]"
                        : "border-white/30 text-[#FBF9F5]"
                    }`}
                  >
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Revolving Pizza + Topping Burst + Ingredient Breakdown */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
            <div
              className="relative w-[min(82vw,340px)] sm:w-[420px] aspect-square flex items-center justify-center"
              style={{ perspective: "1200px" }}
            >
              {/* Radial Burst of Transparent Ingredient PNGs */}
              <AnimatePresence mode="popLayout">
                {pizza.floatingParticles.slice(0, 4).map((p, idx) => {
                  const burst = BURST_ANGLES[idx % BURST_ANGLES.length];
                  return (
                    <motion.div
                      key={`${burstKey}-${p.id}`}
                      initial={{
                        opacity: 0,
                        scale: 0.2,
                        x: 0,
                        y: 0,
                        rotate: 0,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        x: burst.x,
                        y: burst.y,
                        rotate: burst.rotate,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.3,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 165,
                        damping: 16,
                      }}
                      className="pointer-events-none absolute w-16 sm:w-20 aspect-square z-20 hidden sm:block"
                    >
                      <img
                        src={p.src}
                        alt=""
                        width={160}
                        height={160}
                        className="w-full h-full object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.35)]"
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Revolving Matching Pizza */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={pizza.id}
                  initial={{
                    opacity: 0,
                    scale: 0.72,
                    rotateZ: 95,
                    rotateY: -40,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotateZ: 0,
                    rotateY: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.72,
                    rotateZ: -95,
                    rotateY: 40,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 125,
                    damping: 18,
                  }}
                  className="relative z-10 w-[86%] h-[86%]"
                >
                  <div className="w-full h-full animate-ambient-spin-reverse">
                    <img
                      src={pizza.image}
                      alt={`${pizza.fullName} matching ${activeCraving.label}`}
                      width={960}
                      height={960}
                      className="w-full h-full object-contain drop-shadow-[0_26px_38px_rgba(0,0,0,0.42)]"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Reserved-height Ingredient Breakdown & CTA */}
            <div className="w-full max-w-md lg:text-right mt-4 min-h-[168px] flex flex-col justify-between">
              <div>
                <div className="flex items-baseline lg:justify-end justify-between gap-4 mb-1.5">
                  <h3 className="font-display text-3xl uppercase tracking-tight">
                    {pizza.fullName}
                  </h3>
                  <span className="font-display text-2xl tabular-nums text-[#F5DFBE]">
                    ${pizza.price}
                  </span>
                </div>
                <p className="text-sm text-[#FBF9F5]/82 leading-relaxed mb-4">
                  {activeCraving.tagline}
                </p>

                <div className="flex flex-wrap lg:justify-end gap-2 mb-5">
                  {pizza.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="rounded-full bg-black/18 border border-white/20 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => addItem(pizza, true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FBF9F5] text-[#141210] px-6 py-3.5 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#141210] hover:text-[#FBF9F5] transition-colors duration-200 active:scale-95 cursor-pointer tabular-nums"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>ADD TO ORDER — ${pizza.price}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
