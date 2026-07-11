"use client";

import { useState } from "react";
import { AlertCircle, Landmark } from "lucide-react";
import { COUNTRY_GUIDES, FINANCIAL_DISCLAIMER } from "@/lib/investmentData";

export function InvestmentGuideView() {
  const [activeMarket, setActiveMarket] = useState(COUNTRY_GUIDES[0].market);
  const guide = COUNTRY_GUIDES.find((g) => g.market === activeMarket)!;

  return (
    <div className="px-7 pb-16 pt-6">
      <h1 className="font-display text-[26px] font-semibold text-ink">Investment guide</h1>
      <p className="mt-1 max-w-2xl text-[13px] text-muted">
        A reference for what account types exist in each market and their general rules — not a recommendation of
        what to buy or where to put your money.
      </p>

      <div className="mt-3 flex items-start gap-2 rounded-lg border border-brass/40 bg-brass-soft px-4 py-3 text-[12.5px] text-ink">
        <AlertCircle size={15} className="mt-0.5 shrink-0 text-brass" />
        {FINANCIAL_DISCLAIMER}
      </div>

      <div className="mt-6 flex gap-2">
        {COUNTRY_GUIDES.map((g) => (
          <button
            key={g.market}
            onClick={() => setActiveMarket(g.market)}
            className={`rounded-full border px-4 py-1.5 text-[13px] ${
              activeMarket === g.market ? "border-ink bg-ink text-white" : "border-line text-muted"
            }`}
          >
            {g.countryName}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-line bg-surface p-5">
        <div className="mb-1 flex items-center gap-2">
          <Landmark size={16} className="text-brass" />
          <h2 className="font-display text-[18px] font-semibold text-ink">{guide.countryName}</h2>
          <span className="text-[11.5px] text-muted">
            {guide.regulator} · {guide.currency}
          </span>
        </div>
        <p className="mb-5 text-[13px] leading-relaxed text-muted">{guide.overview}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          {guide.vehicles.map((v) => (
            <div key={v.name} className="rounded-lg border border-line p-4">
              <div className="font-display text-[14.5px] font-semibold text-ink">{v.name}</div>
              <div className="mb-2.5 text-[12px] italic text-muted">{v.summary}</div>
              <ul className="space-y-1.5">
                {v.details.map((d, i) => (
                  <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-ink">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brass" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
