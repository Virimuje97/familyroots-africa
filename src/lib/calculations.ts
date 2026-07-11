import { Transaction } from "./types";

/**
 * Suggested budget split using the widely-used 50/30/20 guideline:
 * 50% needs, 30% wants, 20% savings/debt paydown. This is a common rule of
 * thumb, not personal financial advice — it's a starting point to compare
 * your actual spending against, not a target that fits every situation.
 */
export function budgetSplit(monthlyIncome: number) {
  return {
    needs: monthlyIncome * 0.5,
    wants: monthlyIncome * 0.3,
    savings: monthlyIncome * 0.2,
  };
}

/**
 * Future value of a monthly contribution stream plus an optional starting
 * lump sum, compounded monthly. Standard time-value-of-money formula.
 * This is a projection based on the assumptions you enter — real returns
 * vary and are never guaranteed.
 */
export function projectSavingsGrowth({
  startingAmount,
  monthlyContribution,
  annualReturnPct,
  years,
}: {
  startingAmount: number;
  monthlyContribution: number;
  annualReturnPct: number;
  years: number;
}) {
  const months = Math.round(years * 12);
  const monthlyRate = annualReturnPct / 100 / 12;

  const points: { month: number; value: number; contributed: number }[] = [];
  let value = startingAmount;
  let contributed = startingAmount;

  for (let m = 0; m <= months; m++) {
    if (m > 0) {
      value = value * (1 + monthlyRate) + monthlyContribution;
      contributed += monthlyContribution;
    }
    if (m % 12 === 0 || m === months) {
      points.push({ month: m, value, contributed });
    }
  }

  return {
    finalValue: value,
    totalContributed: contributed,
    totalGrowth: value - contributed,
    yearlyPoints: points,
  };
}

export function formatMoney(amount: number, currency: string) {
  const symbol = currency === "USD" ? "$" : currency === "ZAR" ? "R" : "N$";
  const rounded = Math.round(amount * 100) / 100;
  return `${symbol}${rounded.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ---------------------------------------------------------------------------
// Shared aggregation logic. Pulled out as pure functions so both the store
// (all-time totals) and the Dashboard (period-filtered totals) compute
// things the same way from whatever transaction list they're given —
// there's exactly one place that knows how a "total" or "category
// breakdown" is derived from a list of transactions.
// ---------------------------------------------------------------------------
export interface CurrencyTotals {
  currency: string;
  income: number;
  expenses: number;
  net: number;
  savingsRate: number;
}

export function computeTotalsByCurrency(transactions: Transaction[]): CurrencyTotals[] {
  const currencies = Array.from(new Set(transactions.map((t) => t.currency)));
  return currencies.map((currency) => {
    const forCurrency = transactions.filter((t) => t.currency === currency);
    const income = forCurrency.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expenses = forCurrency.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return {
      currency,
      income,
      expenses,
      net: income - expenses,
      savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
    };
  });
}

export interface CategoryGroup {
  currency: string;
  categories: { category: string; amount: number }[];
}

export function computeExpensesByCategory(transactions: Transaction[]): CategoryGroup[] {
  const currencies = Array.from(new Set(transactions.map((t) => t.currency)));
  return currencies.map((currency) => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === "expense" && t.currency === currency)
      .forEach((t) => map.set(t.category, (map.get(t.category) ?? 0) + t.amount));
    return {
      currency,
      categories: Array.from(map.entries())
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount),
    };
  });
}
