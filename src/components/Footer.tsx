"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

export function Footer() {
  const { openDrawer } = useCart();
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="bg-[#0C0A09] text-[#FBF9F5] pt-16 sm:pt-24 pb-10 border-t border-white/10 overflow-hidden">
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8">
        {/* Top Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          <div className="lg:col-span-4">
            <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6C79C] mb-3">
              WOOD-FIRED KITCHEN
            </span>
            <p className="text-sm text-[#FBF9F5]/75 leading-relaxed max-w-xs mb-5">
              420 Mercer Alley, SoHo, New York, NY 10013. Hand-stretched dough
              baked at 900°F to order.
            </p>
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] text-[#FBF9F5] px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#EF4444] transition-colors duration-200 active:scale-95 cursor-pointer"
            >
              <span>ORDER NOW</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-3">
            <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FBF9F5]/50 mb-3">
              NAVIGATION
            </span>
            <ul className="flex flex-col gap-2.5 text-sm">
              {[
                { label: "Hero Showcase", href: "#top" },
                { label: "Signature Menu", href: "#menu" },
                { label: "First Slice Experience", href: "#experience" },
                { label: "Our Craft Story", href: "#story" },
                { label: "Craving Selector", href: "#cravings" },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className="text-[#FBF9F5]/78 hover:text-[#FBF9F5] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FBF9F5]/50 mb-3">
              OVEN HOURS
            </span>
            <ul className="flex flex-col gap-2 text-sm text-[#FBF9F5]/78 tabular-nums">
              <li className="flex justify-between max-w-[220px]">
                <span>Tue — Thu</span>
                <span>12:00 — 22:30</span>
              </li>
              <li className="flex justify-between max-w-[220px]">
                <span>Fri — Sun</span>
                <span>12:00 — 23:30</span>
              </li>
              <li className="flex justify-between max-w-[220px] text-[#FBF9F5]/45">
                <span>Monday</span>
                <span>Dough Rest</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FBF9F5]/50 mb-3">
              CONNECT
            </span>
            <p className="text-sm text-[#FBF9F5]/78 tabular-nums mb-2">
              +1 (212) 555-0194
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <a
                href="mailto:mustufak261@gmail.com"
                className="text-[#FBF9F5]/78 hover:text-[#FBF9F5] transition-colors break-all"
              >
                mustufak261@gmail.com
              </a>
              <a
                href="https://www.instagram.com/thewayiam_mskayy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#FBF9F5]/78 hover:text-[#E6C79C] transition-colors w-fit"
              >
                <span>Instagram</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/Mskayy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#FBF9F5]/78 hover:text-[#E6C79C] transition-colors w-fit"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Oversized Wordmark */}
        <div className="pt-8 sm:pt-10 pb-4 select-none">
          <div className="font-display text-[clamp(5.2rem,20.5vw,16.5rem)] leading-[0.82] uppercase tracking-[-0.02em] text-center text-[#FBF9F5]">
            PIZZA H!
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 text-xs text-[#FBF9F5]/55">
          <span>© 2026 MSKAYY. All rights reserved.</span>
          <span>PIZZA H! Artisanal Wood-Fired Kitchen</span>
        </div>
      </div>
    </footer>
  );
}
