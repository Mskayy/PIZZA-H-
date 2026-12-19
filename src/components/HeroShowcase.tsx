"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { HERO_FLAVORS, type FloatingParticle } from "@/data/pizzas";
import { useCart } from "@/context/CartContext";

function FloatingIngredient({
  particle,
  direction,
  mouseX,
  mouseY,
}: {
  particle: FloatingParticle;
  direction: number;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
}) {
  const px = useTransform(
    mouseX,
    [-0.5, 0.5],
    [-26 * particle.depthMultiplier, 26 * particle.depthMultiplier]
  );
  const py = useTransform(
    mouseY,
    [-0.5, 0.5],
    [-22 * particle.depthMultiplier, 22 * particle.depthMultiplier]
  );

  const springPx = useSpring(px, { stiffness: 120, damping: 20 });
  const springPy = useSpring(py, { stiffness: 120, damping: 20 });

  return (
    <motion.div
      style={{
        left: `${50 + particle.x}%`,
        top: `${50 + particle.y}%`,
        translateZ: particle.z,
        width: particle.size,
        height: particle.size,
      }}
      initial={{
        opacity: 0,
        scale: 0.35,
        x: direction * 90,
        rotate: particle.rotate - 40 * direction,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        x: 0,
        rotate: particle.rotate,
      }}
      exit={{
        opacity: 0,
        scale: 0.3,
        x: direction * -90,
        rotate: particle.rotate + 40 * direction,
      }}
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 18,
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none z-20 hidden sm:block"
    >
      <motion.div style={{ x: springPx, y: springPy }}>
        <div
          className={
            particle.variant === "a" ? "animate-float-a" : "animate-float-b"
          }
        >
          <img
            src={particle.src}
            alt={particle.alt}
            width={particle.size}
            height={particle.size}
            className="h-auto w-full object-contain drop-shadow-[0_18px_20px_rgba(0,0,0,0.34)]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const { addItem, setHeroIsLight } = useCart();

  const activeFlavor = HERO_FLAVORS[activeIndex];

  useEffect(() => {
    setHeroIsLight(activeFlavor.isLightTheme);
  }, [activeFlavor.isLightTheme, setHeroIsLight]);

  const transitionLockRef = useRef(false);

  const goTo = useCallback(
    (nextIdx: number, dir?: number) => {
      if (transitionLockRef.current) return;
      transitionLockRef.current = true;
      window.setTimeout(() => {
        transitionLockRef.current = false;
      }, 260);

      const normalized =
        (nextIdx + HERO_FLAVORS.length) % HERO_FLAVORS.length;
      const computedDir =
        dir !== undefined ? dir : normalized > activeIndex ? 1 : -1;
      setDirection(computedDir);
      setActiveIndex(normalized);
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    goTo(activeIndex + 1, 1);
  }, [activeIndex, goTo]);

  const handlePrev = useCallback(() => {
    goTo(activeIndex - 1, -1);
  }, [activeIndex, goTo]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  // 3D Stage Cursor Tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), {
    stiffness: 160,
    damping: 22,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-16, 16]), {
    stiffness: 160,
    damping: 22,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const isLight = activeFlavor.isLightTheme;

  return (
    <section
      id="top"
      aria-label="Featured 3D Pizza Showcase"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        backgroundColor: activeFlavor.bgHex,
        color: activeFlavor.inkHex,
      }}
      className="relative min-h-[100dvh] lg:h-[100dvh] lg:min-h-[720px] lg:max-h-[1080px] w-full overflow-hidden transition-colors duration-700 ease-out flex flex-col justify-between pt-24 pb-7 sm:pb-10"
    >
      {/* Dynamic Radial Spotlight */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 50% 56%, ${activeFlavor.radialGlow} 0%, transparent 64%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
      />

      {/* BACK LAYER: Giant Condensed Flavor Name */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[13%] lg:top-[11%] z-0 flex justify-center overflow-hidden px-2 select-none"
      >
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={activeFlavor.id}
            custom={direction}
            initial={{
              opacity: 0,
              y: 80,
              x: direction * 90,
            }}
            animate={{
              opacity: isLight ? 0.14 : 0.22,
              y: 0,
              x: 0,
            }}
            exit={{
              opacity: 0,
              y: -70,
              x: direction * -90,
            }}
            transition={{
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full text-center"
          >
            <span className="font-display block w-full text-[clamp(4.4rem,16.8vw,17.5rem)] leading-[0.84] uppercase tracking-[-0.02em] whitespace-nowrap">
              {activeFlavor.displayName}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Flanking Left / Right Circular Navigation Buttons */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous pizza"
        className="absolute left-3 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center size-10 sm:size-12 lg:size-14 rounded-full bg-[#FBF9F5]/90 backdrop-blur-md text-[#141210] border border-[#2A1810]/15 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.38)] hover:scale-105 hover:bg-[#FBF9F5] active:scale-95 transition-[transform,background-color,box-shadow] duration-200 cursor-pointer"
      >
        <ChevronLeft className="size-5 lg:size-6" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next pizza"
        className="absolute right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center size-10 sm:size-12 lg:size-14 rounded-full bg-[#FBF9F5]/90 backdrop-blur-md text-[#141210] border border-[#2A1810]/15 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.38)] hover:scale-105 hover:bg-[#FBF9F5] active:scale-95 transition-[transform,background-color,box-shadow] duration-200 cursor-pointer"
      >
        <ChevronRight className="size-5 lg:size-6" aria-hidden="true" />
      </button>

      {/* CENTER STAGE: 3D Revolving Pizza + Multi-Depth Floating Toppings */}
      <div
        className="relative z-10 flex-1 flex items-center justify-center w-full max-w-6xl mx-auto px-14 sm:px-20 mt-4 sm:mt-8 lg:mt-10"
        style={{ perspective: "1200px" }}
      >
        <motion.div
          style={{
            rotateX: tiltX,
            rotateY: tiltY,
            transformStyle: "preserve-3d",
          }}
          className="relative flex items-center justify-center w-[min(66vw,310px)] sm:w-[min(58vw,440px)] lg:w-[min(44vw,540px)] aspect-square"
        >
          {/* Floating Transparent Ingredient Particles */}
          <AnimatePresence mode="popLayout">
            {activeFlavor.floatingParticles.map((p) => (
              <FloatingIngredient
                key={`${activeFlavor.id}-${p.id}`}
                particle={p}
                direction={direction}
                mouseX={mouseX}
                mouseY={mouseY}
              />
            ))}
          </AnimatePresence>

          {/* Main 3D Revolving Pizza */}
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.div
              key={activeFlavor.id}
              custom={direction}
              initial={{
                opacity: 0,
                scale: 0.68,
                x: direction * 210,
                rotateZ: direction * 115,
                rotateY: direction * -55,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                x: 0,
                rotateZ: 0,
                rotateY: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.68,
                x: direction * -210,
                rotateZ: direction * -115,
                rotateY: direction * 55,
              }}
              transition={{
                type: "spring",
                stiffness: 115,
                damping: 17,
                mass: 0.95,
              }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {/* Soft grounded shadow beneath the levitating pizza */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[10%] rounded-full bg-black/35 blur-2xl translate-y-6 -z-10"
              />
              <div className="w-full h-full animate-ambient-spin">
                <img
                  src={activeFlavor.image}
                  alt={`${activeFlavor.fullName} wood-fired pizza`}
                  width={960}
                  height={960}
                  className="w-full h-full object-contain select-none drop-shadow-[0_28px_36px_rgba(0,0,0,0.42)]"
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* FRONT HUD: Left Controls/Info */}
      <div className="relative z-30 w-full max-w-6xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        {/* Front Left: Reserved-height flavor HUD */}
        <div className="max-w-md min-h-[196px] flex flex-col justify-end">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-display text-3xl sm:text-4xl leading-none tabular-nums">
              {activeFlavor.index}
            </span>
            <span
              className={`h-px w-8 ${
                isLight ? "bg-[#141210]/35" : "bg-[#FBF9F5]/35"
              }`}
            />
            <span
              style={{ color: activeFlavor.mutedInkHex }}
              className="text-xs font-semibold tracking-[0.18em] uppercase tabular-nums"
            >
              05 FLAVORS
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeFlavor.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.26, ease: "easeOut" }}
              className="min-h-[108px]"
            >
              <h1 className="font-display text-3xl sm:text-4xl tracking-tight leading-none uppercase mb-2">
                {activeFlavor.fullName}
              </h1>
              <p
                style={{ color: activeFlavor.mutedInkHex }}
                className="text-sm sm:text-[15px] leading-relaxed line-clamp-2 max-w-sm"
              >
                {activeFlavor.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-3 mt-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous pizza flavor"
              className={`inline-flex items-center justify-center size-11 rounded-full border transition-colors duration-200 active:scale-95 cursor-pointer ${
                isLight
                  ? "border-[#141210]/25 bg-[#141210]/5 hover:bg-[#141210] hover:text-[#FBF9F5]"
                  : "border-white/30 bg-white/10 hover:bg-white hover:text-[#141210]"
              }`}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next pizza flavor"
              className={`inline-flex items-center justify-center size-11 rounded-full border transition-colors duration-200 active:scale-95 cursor-pointer ${
                isLight
                  ? "border-[#141210]/25 bg-[#141210]/5 hover:bg-[#141210] hover:text-[#FBF9F5]"
                  : "border-white/30 bg-white/10 hover:bg-white hover:text-[#141210]"
              }`}
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => addItem(activeFlavor, true)}
              className={`inline-flex items-center gap-2 rounded-full px-5 h-11 text-xs font-bold tracking-[0.14em] uppercase transition-colors duration-200 active:scale-95 cursor-pointer tabular-nums ${
                isLight
                  ? "bg-[#141210] text-[#FBF9F5] hover:bg-[#C8102E]"
                  : "bg-[#FBF9F5] text-[#141210] hover:bg-[#E6C79C]"
              }`}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>ADD — ${activeFlavor.price}</span>
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
