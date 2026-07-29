"use client";

import { BrandName } from "@/lib/names";

export function DuelCard({
  brand,
  onSelect,
}: {
  brand: BrandName;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="corner-tick group flex-1 rounded-2xl border border-line bg-panel/80 p-6 text-left shadow-panel backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-ember/60 hover:shadow-glowEmber focus:outline-none focus-visible:border-ember md:p-10"
    >
      <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-white transition group-hover:text-ember md:text-3xl">
        {brand.name}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
        {brand.desc}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {brand.tags.map((t) => (
          <span
            key={t}
            className="rounded border border-blueprint/30 px-2 py-1 text-[11px] uppercase tracking-wider text-blueprint/80"
          >
            {t}
          </span>
        ))}
      </div>
    </button>
  );
}
