"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { budgetSplit, formatMoney, projectSavingsGrowth } from "@/lib/calculations";
import { Currency } from "@/lib/types";

export function BudgetView({ currency }: { currency: Currency }) {
  const [income, setIncome] = useState("");
  const [starting, setStarting] = useState("");
  const [monthly, setMonthly] = useState("");
  const [rate, setRate] = useState("7");
  const [years, setYears] = useState("10");

  const split = useMemo(() => budgetSplit(Number(income) || 0), [income]);

  const projection = useMemo(
    () =>
      projectSavingsGrowth({
        startingAmount: Number(starting) || 0,
        monthlyContribution: Number(monthly) || 0,
        annualReturnPct: Number(rate) || 0,
        years: Number(years) || 0,
      }),
    [starting, monthly, rate, years]
  );

  const maxYearly = Math.max(1, ...projection.yearlyPoints.map((p) => p.value));

  return (
    <div className="flex flex-wrap gap-6 px-7 pb-16 pt-6">
      <div className="w-full max-w-[400px] flex-1">
        <h2 className="mb-1 font-display text-[19px] font-semibold text-ink">50/30/20 budget split</h2>
        <p className="mb-4 text-[12.5px] text-muted">
          A common starting guideline — 50% needs, 30% wants, 20% savings/debt paydown. Compare it against your
          actual spending in Transactions; it's a reference point, not a rule.
        </p>
        <input
          className="mb-4 w-full rounded-md border border-line bg-surface px-3 py-2.5 font-mono text-[14px] tabular-nums"
          placeholder="Monthly income"
          value={income}
          onChange={(e) => setIncome(e.target.value.replace(/[^0-9.]/g, ""))}
        />
        {Number(income) > 0 && (
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <BudgetRow label="Needs" sub="Housing, food, transport, utilities" value={split.needs} pct={50} tone="ink" currency={currency} />
            <BudgetRow label="Wants" sub="Entertainment, discretionary spending" value={split.wants} pct={30} tone="brass" currency={currency} />
            <BudgetRow label="Savings & debt" sub="Investing, extra debt repayment" value={split.savings} pct={20} tone="teal" currency={currency} last />
          </div>
        )}
      </div>

      <div className="w-full max-w-[440px] flex-1">
        <h2 className="mb-1 font-display text-[19px] font-semibold text-ink">Savings projection</h2>
        <p className="mb-4 flex items-start gap-1.5 text-[12.5px] text-muted">
          <Info size={13} className="mt-0.5 shrink-0" />A projection based on the numbers you enter — real returns
          vary and aren't guaranteed.
        </p>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <LabeledInput label="Starting amount" value={starting} onChange={setStarting} />
          <LabeledInput label="Monthly contribution" value={monthly} onChange={setMonthly} />
          <LabeledInput label="Expected annual return %" value={rate} onChange={setRate} suffix="%" />
          <LabeledInput label="Years" value={years} onChange={setYears} />
        </div>

        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <div className="text-[12px] text-muted">Projected value</div>
            <div className="font-mono text-[20px] font-medium tabular-nums text-ink">
              {formatMoney(projection.finalValue, currency)}
            </div>
          </div>
          <div className="mb-4 flex gap-4 text-[11.5px] text-muted">
            <span>Contributed: {formatMoney(projection.totalContributed, currency)}</span>
            <span className="text-teal">Growth: {formatMoney(projection.totalGrowth, currency)}</span>
          </div>
          <div className="flex h-24 items-end gap-1">
            {projection.yearlyPoints.map((p) => (
              <div key={p.month} className="flex-1" title={formatMoney(p.value, currency)}>
                <div
                  className="w-full rounded-t bg-teal"
                  style={{ height: `${Math.max(2, (p.value / maxYearly) * 96)}px` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BudgetRow({
  label,
  sub,
  value,
  pct,
  tone,
  currency,
  last,
}: {
  label: string;
  sub: string;
  value: number;
  pct: number;
  tone: "ink" | "brass" | "teal";
  currency: string;
  last?: boolean;
}) {
  const dot = { ink: "bg-ink", brass: "bg-brass", teal: "bg-teal" }[tone];
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${last ? "" : "border-b border-line"}`}>
      <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
      <div className="flex-1">
        <div className="text-[13.5px] text-ink">
          {label} <span className="text-muted">· {pct}%</span>
        </div>
        <div className="text-[11px] text-muted">{sub}</div>
      </div>
      <div className="font-mono text-[13.5px] tabular-nums text-ink">{formatMoney(value, currency)}</div>
    </div>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-muted">{label}</label>
      <div className="relative">
        <input
          className="w-full rounded-md border border-line bg-surface px-3 py-2 font-mono text-[13.5px] tabular-nums"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-muted">{suffix}</span>}
      </div>
    </div>
  );
}
