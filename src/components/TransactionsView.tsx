"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Currency, EXPENSE_CATEGORIES, INCOME_CATEGORIES, Transaction, TransactionType } from "@/lib/types";
import { formatMoney } from "@/lib/calculations";

interface Props {
  transactions: Transaction[];
  currency: Currency;
  onAdd: (data: Omit<Transaction, "id">) => void;
  onDelete: (id: string) => void;
}

const todayISO = () => new Date().toISOString().slice(0, 10);

export function TransactionsView({ transactions, currency, onAdd, onDelete }: Props) {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [txCurrency, setTxCurrency] = useState<Currency>(currency);
  const [recurringMonthly, setRecurringMonthly] = useState(false);

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function handleTypeChange(next: TransactionType) {
    setType(next);
    setCategory(next === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  }

  function handleAdd() {
    const parsed = Number(amount);
    if (!parsed || parsed <= 0) return;
    onAdd({ type, amount: parsed, currency: txCurrency, category, note: note.trim(), date, recurringMonthly });
    setAmount("");
    setNote("");
    setRecurringMonthly(false);
  }

  const sorted = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="flex flex-wrap gap-6 px-7 pb-16 pt-6">
      <div className="w-full max-w-[360px] flex-1 rounded-lg border border-line bg-surface p-5">
        <h2 className="mb-4 font-display text-[17px] font-semibold text-ink">Log a transaction</h2>

        <div className="mb-3 flex gap-2">
          <button
            onClick={() => handleTypeChange("income")}
            className={`flex-1 rounded-md border px-3 py-2 text-[13px] ${
              type === "income" ? "border-teal bg-teal-soft text-teal" : "border-line text-muted"
            }`}
          >
            Income
          </button>
          <button
            onClick={() => handleTypeChange("expense")}
            className={`flex-1 rounded-md border px-3 py-2 text-[13px] ${
              type === "expense" ? "border-brick bg-brick-soft text-brick" : "border-line text-muted"
            }`}
          >
            Expense
          </button>
        </div>

        <div className="mb-3 flex gap-2">
          <input
            className="flex-1 rounded-md border border-line px-3 py-2 font-mono text-[14px] tabular-nums"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
          />
          <select
            className="rounded-md border border-line px-2 py-2 text-[13px]"
            value={txCurrency}
            onChange={(e) => setTxCurrency(e.target.value as Currency)}
          >
            <option value="USD">USD</option>
            <option value="ZAR">ZAR</option>
            <option value="NAD">NAD</option>
          </select>
        </div>

        <select
          className="mb-3 w-full rounded-md border border-line px-3 py-2 text-[13px]"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="mb-3 w-full rounded-md border border-line px-3 py-2 text-[13px]"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <input
          className="mb-3 w-full rounded-md border border-line px-3 py-2 text-[13px]"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <label className="mb-4 flex items-center gap-2 text-[12.5px] text-muted">
          <input type="checkbox" checked={recurringMonthly} onChange={(e) => setRecurringMonthly(e.target.checked)} />
          Repeats monthly
        </label>

        <button
          onClick={handleAdd}
          disabled={!amount || Number(amount) <= 0}
          className="flex w-full items-center justify-center gap-1.5 rounded-md bg-ink px-3.5 py-2.5 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Plus size={14} /> Add transaction
        </button>
      </div>

      <div className="flex-1 basis-[420px]">
        {sorted.length === 0 ? (
          <div className="py-16 text-center text-[13px] text-muted">No transactions yet.</div>
        ) : (
          <div className="rounded-lg border border-line bg-surface">
            {sorted.map((t, i) => (
              <div
                key={t.id}
                className={`group flex items-center gap-3 px-4 py-3 ${i !== sorted.length - 1 ? "border-b border-line" : ""}`}
              >
                <div className="w-20 shrink-0 font-mono text-[11px] tabular-nums text-muted">{t.date}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] text-ink">
                    {t.category}
                    {t.recurringMonthly && <span className="ml-1.5 text-[10.5px] text-muted">↻ monthly</span>}
                  </div>
                  {t.note && <div className="truncate text-[11.5px] text-muted">{t.note}</div>}
                </div>
                <div
                  className={`w-28 shrink-0 text-right font-mono text-[13.5px] tabular-nums ${
                    t.type === "income" ? "text-teal" : "text-brick"
                  }`}
                >
                  {t.type === "income" ? "+" : "−"}
                  {formatMoney(t.amount, t.currency)}
                </div>
                <button
                  onClick={() => onDelete(t.id)}
                  className="text-muted opacity-0 transition hover:text-brick group-hover:opacity-100"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
