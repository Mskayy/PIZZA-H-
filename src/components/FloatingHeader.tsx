"use client";

import React, { useState, useRef } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const NAV_LINKS = [
  { label: "MENU", href: "#menu" },
  { label: "OUR STORY", href: "#story" },
  { label: "EXPERIENCE", href: "#experience" },
  { label: "CRAVINGS", href: "#cravings" },
];

export function FloatingHeader() {
  const { totalItems, openDrawer } = useCart();
  const { scrollTo } = useSmoothScroll();
  const [mobileOpen, setMobileOpen] = useState(false);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const springX = useSpring(magX, { stiffness: 320, damping: 22 });
  const springY = useSpring(magY, { stiffness: 320, damping: 22 });

  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    magX.set(dx * 0.22);
    magY.set(dy * 0.28);
  };

  const handleMagneticLeave = () => {
    magX.set(0);
    magY.set(0);
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    scrollTo(href);
  };

  const glassNavStyle: React.CSSProperties = {
    backdropFilter: "blur(18px) saturate(185%) contrast(106%)",
    WebkitBackdropFilter: "blur(18px) saturate(185%) contrast(106%)",
    background:
      "linear-gradient(180deg, rgba(20, 20, 24, 0.42) 0%, rgba(12, 12, 15, 0.30) 100%)",
    border: "1px solid rgba(255, 255, 255, 0.24)",
    boxShadow:
      "0 12px 32px -6px rgba(0, 0, 0, 0.38), inset 0 1.5px 1px rgba(255, 255, 255, 0.50), inset 0 -1.5px 2px rgba(0, 0, 0, 0.40)",
  };

  const crispTextShadow: React.CSSProperties = {
    textShadow: "0 1px 2px rgba(0, 0, 0, 0.30)",
  };

  return (
    <header className="fixed top-6 inset-x-0 z-50 flex flex-col items-center px-3 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        style={glassNavStyle}
        className="pointer-events-auto relative flex items-center justify-between w-full max-w-6xl rounded-full px-4 py-2.5 sm:px-6 text-[#FBF9F5] transition-colors duration-300"
      >
        {/* Left: Bold PIZZA H! Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, "#top")}
          style={crispTextShadow}
          className="group flex items-center gap-2 rounded-full py-1 pr-2 focus-visible:outline-current"
          aria-label="PIZZA H! Home"
        >
          <span className="font-display text-2xl sm:text-[1.65rem] tracking-tight leading-none uppercase">
            PIZZA H
          </span>
          {/* Minimalist geometric slice exclamation mark accent */}
          <svg
            width="14"
            height="24"
            viewBox="0 0 14 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:rotate-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.30)]"
          >
            <path
              d="M2.5 2.5C5.5 1.2 9 1.2 11.5 2.5L7 15.5L2.5 2.5Z"
              fill="currentColor"
            />
            <circle cx="7" cy="20.5" r="2.2" fill="currentColor" />
          </svg>
        </a>

        {/* Center: Uppercase micro-links */}
        <ul className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                style={crispTextShadow}
                className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#FBF9F5]/90 hover:text-[#FBF9F5] transition-opacity duration-200 rounded-full px-1.5 py-1"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: Magnetic ORDER NOW CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2">
          <motion.button
            ref={btnRef}
            type="button"
            style={{ x: springX, y: springY }}
            onMouseMove={handleMagneticMove}
            onMouseLeave={handleMagneticLeave}
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs font-bold tracking-[0.14em] uppercase bg-[#FBF9F5] text-[#141210] hover:bg-[#E6C79C] transition-colors duration-200 active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            <span>ORDER NOW</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums bg-[#C8102E] text-[#FBF9F5]">
                {totalItems}
              </span>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center size-9 rounded-full bg-white/15 text-[#FBF9F5] hover:bg-white/25 transition-colors duration-200 active:scale-95 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Glassy Nav Popover */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={glassNavStyle}
            className="pointer-events-auto mt-2.5 w-full max-w-6xl rounded-3xl p-4 md:hidden text-[#FBF9F5]"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    style={crispTextShadow}
                    className="block rounded-2xl px-4 py-3 text-xs font-semibold tracking-[0.18em] uppercase hover:bg-white/10 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
