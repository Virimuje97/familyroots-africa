import { formatMoney, projectSavingsGrowth } from "@/lib/calculations";

interface FlowNode {
  label: string;
  amount: number;
  tone: "expense" | "saved";
}

const SANKEY_ASSUMED_RETURN = 7; // % annual, same long-run assumption used as the Budget tab's default

export function CashflowSankey({
  income,
  categories,
  currency,
}: {
  income: number;
  categories: { category: string; amount: number }[];
  currency: string;
}) {
  const expenseTotal = categories.reduce((s, c) => s + c.amount, 0);
  const saved = income - expenseTotal;
  const overspent = saved < 0;

  const nodes: FlowNode[] = overspent
    ? categories.map((c) => ({ label: c.category, amount: c.amount, tone: "expense" as const }))
    : [
        ...(saved > 0 ? [{ label: "Saved", amount: saved, tone: "saved" as const }] : []),
        ...categories.map((c) => ({ label: c.category, amount: c.amount, tone: "expense" as const })),
      ];

  const total = overspent ? expenseTotal : income;
  if (total <= 0 || nodes.length === 0) return null;

  const width = 560;
  const height = Math.max(200, 46 * nodes.length + 40);
  const pad = 16;
  const gap = 10;
  const leftX = 16;
  const barW = 14;
  const rightX = width - 190;

  const leftUsable = height - pad * 2;
  const leftScale = leftUsable / total;
  let leftCursor = pad;
  const leftSegs = nodes.map((n) => {
    const y0 = leftCursor;
    const h = n.amount * leftScale;
    leftCursor = y0 + h;
    return { y0, y1: y0 + h };
  });

  const totalGap = gap * (nodes.length - 1);
  const rightUsable = height - pad * 2 - totalGap;
  const rightScale = rightUsable / total;
  let rightCursor = pad;
  const rightSegs = nodes.map((n) => {
    const y0 = rightCursor;
    const h = n.amount * rightScale;
    rightCursor = y0 + h + gap;
    return { y0, y1: y0 + h };
  });

  const midX = (leftX + barW + rightX) / 2;

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full">
        <rect x={leftX} y={pad} width={barW} height={leftUsable} rx={3} className="fill-ink" />
        <text x={leftX} y={pad - 6} className="fill-muted text-[10px]">
          Income
        </text>

        {nodes.map((n, i) => {
          const l = leftSegs[i];
          const r = rightSegs[i];
          const path = `M ${leftX + barW} ${l.y0} C ${midX} ${l.y0}, ${midX} ${r.y0}, ${rightX} ${r.y0} L ${rightX} ${r.y1} C ${midX} ${r.y1}, ${midX} ${l.y1}, ${leftX + barW} ${l.y1} Z`;
          const ribbonClass = n.tone === "saved" ? "fill-brass/40" : "fill-brick/20";
          const barClass = n.tone === "saved" ? "fill-brass" : "fill-brick/70";
          return (
            <g key={n.label}>
              <path d={path} className={ribbonClass} />
              <rect x={rightX} y={r.y0} width={barW} height={Math.max(1, r.y1 - r.y0)} rx={3} className={barClass} />
              <text x={rightX + barW + 8} y={(r.y0 + r.y1) / 2 - 4} className="fill-ink text-[11.5px] font-medium">
                {n.label}
                {n.tone === "saved" ? " ✦" : ""}
              </text>
              <text
                x={rightX + barW + 8}
                y={(r.y0 + r.y1) / 2 + 10}
                className={`text-[10.5px] tabular-nums ${n.tone === "saved" ? "fill-brass" : "fill-muted"}`}
              >
                {formatMoney(n.amount, currency)}
              </text>
            </g>
          );
        })}
      </svg>

      {overspent && (
        <div className="mt-2 rounded-md bg-brick-soft px-3 py-2 text-[12px] text-brick">
          Expenses were {formatMoney(Math.abs(saved), currency)} more than income this period — nothing flowed to
          savings.
        </div>
      )}
    </div>
  );
}

export function SavingsMomentum({ monthlySaved, currency }: { monthlySaved: number; currency: string }) {
  if (monthlySaved <= 0) {
    return (
      <div className="rounded-lg border border-line bg-surface p-4">
        <div className="mb-1 text-[11px] uppercase tracking-wider text-muted">Momentum</div>
        <p className="text-[12.5px] leading-relaxed text-ink">
          Nothing left over to grow yet this period. Even a small, consistent amount compounds meaningfully over
          years — the Budget &amp; saving tab can help find room for one.
        </p>
      </div>
    );
  }

  const decade = projectSavingsGrowth({
    startingAmount: 0,
    monthlyContribution: monthlySaved,
    annualReturnPct: SANKEY_ASSUMED_RETURN,
    years: 10,
  });
  const quarterCentury = projectSavingsGrowth({
    startingAmount: 0,
    monthlyContribution: monthlySaved,
    annualReturnPct: SANKEY_ASSUMED_RETURN,
    years: 25,
  });

  return (
    <div className="rounded-lg border border-brass/40 bg-brass-soft p-4">
      <div className="mb-1 text-[11px] uppercase tracking-wider text-ink/70">Momentum</div>
      <p className="mb-3 text-[12.5px] leading-relaxed text-ink">
        Keep saving {formatMoney(monthlySaved, currency)}/month at an estimated {SANKEY_ASSUMED_RETURN}% average
        annual return and compounding does real work:
      </p>
      <div className="flex gap-6">
        <div>
          <div className="text-[10.5px] text-ink/60">In 10 years</div>
          <div className="font-mono text-[17px] font-semibold tabular-nums text-ink">
            {formatMoney(decade.finalValue, currency)}
          </div>
        </div>
        <div>
          <div className="text-[10.5px] text-ink/60">In 25 years</div>
          <div className="font-mono text-[17px] font-semibold tabular-nums text-ink">
            {formatMoney(quarterCentury.finalValue, currency)}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[10.5px] text-ink/60">
        A projection based on this assumption, not a promise — real returns vary. Adjust the numbers yourself in
        Budget &amp; saving.
      </p>
    </div>
  );
}
