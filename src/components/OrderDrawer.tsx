"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, CheckCircle2, Flame } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { HERO_FLAVORS } from "@/data/pizzas";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

type CheckoutStage = "browsing" | "submitting" | "confirmed";

export function OrderDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    subtotal,
    totalItems,
  } = useCart();
  const { scrollTo } = useSmoothScroll();

  const [pickupSlot, setPickupSlot] = useState("ASAP · 20 MIN");
  const [stage, setStage] = useState<CheckoutStage>("browsing");
  const [orderNumber, setOrderNumber] = useState("PH-4802");

  // Escape key dismissal
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setStage("submitting");
    window.setTimeout(() => {
      const code = `PH-${Math.floor(4000 + Math.random() * 5000)}`;
      setOrderNumber(code);
      setStage("confirmed");
      clearCart();
    }, 550);
  };

  const resetDrawer = () => {
    setStage("browsing");
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your PIZZA H! Order"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Slide-out Glassy Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative z-10 w-full max-w-md h-full glass-drawer text-[#FBF9F5] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/12">
              <div>
                <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E6C79C]">
                  WOOD-FIRED BAG
                </span>
                <h2 className="font-display text-2xl uppercase tracking-tight tabular-nums">
                  YOUR ORDER ({totalItems})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetDrawer();
                  closeDrawer();
                }}
                aria-label="Close order drawer"
                className="inline-flex items-center justify-center size-10 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {stage === "confirmed" ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="size-16 rounded-full bg-[#114232] text-[#A7F3D0] flex items-center justify-center mb-5">
                    <CheckCircle2 className="size-8" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6C79C] mb-2 tabular-nums">
                    TICKET {orderNumber}
                  </span>
                  <h3 className="font-display text-4xl uppercase tracking-tight mb-3">
                    IN THE OAK OVEN.
                  </h3>
                  <p className="text-sm text-[#FBF9F5]/75 leading-relaxed max-w-xs mb-8">
                    Your dough is hitting the 900°F stone now. Pickup window:{" "}
                    <span className="text-[#FBF9F5] font-semibold">
                      {pickupSlot}
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetDrawer();
                      closeDrawer();
                    }}
                    className="rounded-full bg-[#FBF9F5] text-[#141210] px-6 py-3 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#E6C79C] transition-colors cursor-pointer"
                  >
                    BACK TO PIZZA H!
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <div className="size-14 rounded-full bg-white/8 flex items-center justify-center mb-4 text-[#E6C79C]">
                    <Flame className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-3xl uppercase tracking-tight mb-2">
                    THE BOX IS EMPTY
                  </h3>
                  <p className="text-sm text-[#FBF9F5]/70 max-w-xs leading-relaxed mb-7">
                    Pick a 48-hour fermented classic from our hero stage or start
                    with our signature Margherita.
                  </p>
                  <div className="flex flex-col gap-3 w-full max-w-xs">
                    <button
                      type="button"
                      onClick={() => addItem(HERO_FLAVORS[0], false)}
                      className="rounded-full bg-[#C8102E] text-[#FBF9F5] px-5 py-3 text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#EF4444] transition-colors cursor-pointer"
                    >
                      QUICK-ADD MARGHERITA — $18
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeDrawer();
                        scrollTo("#menu");
                      }}
                      className="rounded-full border border-white/25 px-5 py-3 text-xs font-bold tracking-[0.14em] uppercase hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      EXPLORE SIGNATURE MENU
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {items.map(({ pizza, quantity }) => (
                    <div
                      key={pizza.id}
                      className="flex items-center gap-4 rounded-2xl bg-white/6 border border-white/10 p-3.5"
                    >
                      <img
                        src={pizza.image}
                        alt={pizza.fullName}
                        width={72}
                        height={72}
                        className="size-16 object-contain shrink-0 drop-shadow-md"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-lg uppercase tracking-tight truncate">
                          {pizza.fullName}
                        </h3>
                        <p className="text-xs text-[#FBF9F5]/65 tabular-nums">
                          ${pizza.price} · {pizza.weight}
                        </p>

                        <div className="flex items-center gap-2 mt-2.5">
                          <button
                            type="button"
                            onClick={() => updateQty(pizza.id, -1)}
                            aria-label={`Decrease ${pizza.fullName} quantity`}
                            className="inline-flex items-center justify-center size-7 rounded-full bg-white/12 hover:bg-white/25 transition-colors cursor-pointer"
                          >
                            <Minus className="size-3" aria-hidden="true" />
                          </button>
                          <span className="text-xs font-bold tabular-nums min-w-5 text-center">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(pizza.id, 1)}
                            aria-label={`Increase ${pizza.fullName} quantity`}
                            className="inline-flex items-center justify-center size-7 rounded-full bg-white/12 hover:bg-white/25 transition-colors cursor-pointer"
                          >
                            <Plus className="size-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between self-stretch">
                        <button
                          type="button"
                          onClick={() => removeItem(pizza.id)}
                          aria-label={`Remove ${pizza.fullName}`}
                          className="text-[#FBF9F5]/50 hover:text-[#EF4444] transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                        <span className="font-display text-lg tabular-nums">
                          ${pizza.price * quantity}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Pickup Slot Selector */}
                  <div className="mt-4 pt-4 border-t border-white/12">
                    <span className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#FBF9F5]/60 mb-2.5">
                      PICKUP TIME
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {["ASAP · 20 MIN", "IN 45 MIN", "19:30"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPickupSlot(slot)}
                          className={`rounded-full py-2 px-2 text-[10px] font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                            pickupSlot === slot
                              ? "bg-[#FBF9F5] text-[#141210]"
                              : "bg-white/8 text-[#FBF9F5]/75 hover:bg-white/15"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && stage !== "confirmed" && (
              <div className="px-6 py-5 border-t border-white/12 bg-black/25">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FBF9F5]/70">
                    TOTAL (TAX INCLUDED)
                  </span>
                  <span className="font-display text-3xl tabular-nums">
                    ${subtotal}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={stage === "submitting"}
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#C8102E] text-[#FBF9F5] py-4 text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#EF4444] disabled:opacity-60 transition-colors duration-200 active:scale-[0.98] cursor-pointer"
                >
                  {stage === "submitting"
                    ? "FIRING ORDER..."
                    : `PLACE WOOD-FIRED ORDER — $${subtotal}`}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
