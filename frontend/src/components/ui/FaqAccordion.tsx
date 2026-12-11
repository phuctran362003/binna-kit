"use client";

import { useId, useState } from "react";
import { ChevronDown } from "@/components/icons/HandIcons";
import { cn } from "@/lib/cn";

export type FaqAccordionItem = {
  question: string;
  answer: string;
};

type FaqAccordionProps = {
  items: readonly FaqAccordionItem[];
  /** Index of the item opened on first render. Use null to start fully collapsed. */
  defaultOpenIndex?: number | null;
  className?: string;
};

/**
 * Accessible FAQ dropdown.
 *
 * - Uses real buttons + aria-expanded/aria-controls, so keyboard and screen readers work.
 * - Keeps every answer in the DOM (crawlers and FAQPage schema can still read it).
 * - Animated height transition that collapses to zero and honours reduced-motion.
 * - Only one answer is open at a time to keep the page short on mobile.
 */
export function FaqAccordion({ items, defaultOpenIndex = 0, className }: FaqAccordionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  if (!items.length) return null;

  return (
    <div
      className={cn(
        "faq-accordion mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card",
        className,
      )}
    >
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-faq-button-${index}`;
        const panelId = `${baseId}-faq-panel-${index}`;

        return (
          <div
            key={item.question}
            className={cn(index > 0 && "border-t border-slate-200", isOpen && "bg-emerald-50/40")}
          >
            <h3 className="m-0">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={cn(
                  "focus-ring flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition sm:px-6",
                  isOpen ? "bg-emerald-50/60" : "hover:bg-slate-50",
                )}
              >
                <span className="text-[15px] font-semibold leading-6 text-slate-900 sm:text-base">
                  {item.question}
                </span>
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition duration-300",
                    isOpen
                      ? "rotate-180 border-emerald-200 bg-white text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500",
                  )}
                  aria-hidden="true"
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={cn(
                "grid transition-all duration-300 ease-out motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5 text-sm leading-6 text-slate-600 sm:px-6 sm:text-[15px]">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
