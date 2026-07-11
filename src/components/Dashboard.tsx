"use client";

import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { computeExpensesByCategory, computeTotalsByCurrency, formatMoney } from "@/lib/calculations";
import { CashflowSankey, SavingsMomentum } from "@/components/CashflowSankey";
import { PeriodSelector } from "@/components/PeriodSelector";
import { inRange, monthsBetween, PeriodPreset, resolvePeriod } from "@/lib/period";
import { Transaction } from "@/lib/types";

interface Props {
  transactions: Transaction[];
}

export function Dashboard({ transactions }: Props) {
  const [preset, setPreset] = useState<PeriodPreset>("this-month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const period = useMemo(
    () => resolvePeriod(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const periodTransactions = useMemo(
    () => transactions.filter((t) => inRange(t.date, period.start, period.end)),
    [transactions, period]
  );

  const totalsByCurrency = useMemo(() => computeTotalsByCurrency(periodTransactions), [periodTransactions]);
  const expensesByCategory = useMemo(() => computeExpensesByCategory(periodTransactions), [periodTransactions]);
  const monthSpan = useMemo(() => monthsBetween(period.start, period.end), [period]);

  return (
    <div className="px-7 pb-16 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-semibold text-ink">Overview</h1>
          <p className="mt-1 text-[13px] text-muted">
            {transactions.length === 0
              ? "No transactions logged yet — add your income and expenses to see a report here."
              : `Report for ${period.label}. Amounts in different currencies are shown separately, never blended.`}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <PeriodSelector
          preset={preset}
          onPresetChange={setPreset}
          customStart={customStart}
          customEnd={customEnd}
          onCustomStartChange={setCustomStart}
          onCustomEndChange={setCustomEnd}
        />
      </div>

      {totalsByCurrency.length === 0 && (
        <div className="mt-10 text-center text-[13px] text-muted">
          {transactions.length === 0 ? "Nothing to show yet." : `No transactions fall within ${period.label}.`}
        </div>
      )}

      {totalsByCurrency.map((t) => {
        const categoryGroup = expensesByCategory.find((c) => c.currency === t.currency);
        const maxCategory = Math.max(1, ...(categoryGroup?.categories.map((c) => c.amount) ?? [1]));
        // Average this period's net saving into a monthly figure so Momentum stays meaningful
        // whether the selected period is one month, a year, or an arbitrary custom range.
        const monthlyAverageSaved = t.net / monthSpan;

        return (
          <div key={t.currency} className="mt-7">
            <div className="mb-2.5 text-[11px] uppercase tracking-wider text-muted">{t.currency}</div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryCard icon={<TrendingUp size={16} />} label="Income" value={formatMoney(t.income, t.currency)} tone="teal" />
              <SummaryCard icon={<TrendingDown size={16} />} label="Expenses" value={formatMoney(t.expenses, t.currency)} tone="brick" />
              <SummaryCard
                icon={<PiggyBank size={16} />}
                label="Saved"
                value={`${formatMoney(t.net, t.currency)} (${t.savingsRate.toFixed(1)}%)`}
                tone="brass"
              />
            </div>

            {categoryGroup && categoryGroup.categories.length > 0 && (
              <>
                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
                  <div>
                    <div className="mb-1.5 text-[11px] uppercase tracking-wider text-muted">Cashflow — {period.label}</div>
                    <CashflowSankey income={t.income} categories={categoryGroup.categories} currency={t.currency} />
                  </div>
                  <div>
                    <div className="mb-1.5 text-[11px] uppercase tracking-wider text-muted">
                      {monthSpan > 1 ? "Momentum (monthly average)" : "Momentum"}
                    </div>
                    <SavingsMomentum monthlySaved={monthlyAverageSaved} currency={t.currency} />
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-line bg-surface">
                  {categoryGroup.categories.map((c, i) => (
                    <div
                      key={c.category}
                      className={`flex items-center gap-4 px-4 py-3 ${i !== categoryGroup.categories.length - 1 ? "border-b border-line" : ""}`}
                    >
                      <div className="w-36 shrink-0 text-[13px] text-ink">{c.category}</div>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-parchment">
                        <div className="h-full rounded-full bg-brick" style={{ width: `${(c.amount / maxCategory) * 100}%` }} />
                      </div>
                      <div className="w-24 shrink-0 text-right font-mono text-[13px] tabular-nums text-ink">
                        {formatMoney(c.amount, t.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SummaryCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "teal" | "brick" | "brass" }) {
  const toneClasses = { teal: "bg-teal-soft text-teal", brick: "bg-brick-soft text-brick", brass: "bg-brass-soft text-brass" }[tone];
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className={`mb-3 flex h-8 w-8 items-center justify-center rounded-full ${toneClasses}`}>{icon}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-1 font-mono text-[19px] font-medium tabular-nums text-ink">{value}</div>
    </div>
  );
}
