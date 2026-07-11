"use client";

import { useState } from "react";
import { Plus, Trash2, Info } from "lucide-react";
import { Currency, Holding, Market, VEHICLE_TYPES } from "@/lib/types";
import { formatMoney } from "@/lib/calculations";

interface Row extends Holding {
  costBasis: number;
  marketValue: number;
  gain: number;
  gainPct: number;
}

interface CurrencyGroup {
  currency: string;
  rows: Row[];
  totalCost: number;
  totalValue: number;
  totalGain: number;
  byMarket: { market: string; value: number }[];
}

interface Props {
  groups: CurrencyGroup[];
  defaultCurrency: Currency;
  onAdd: (data: Omit<Holding, "id">) => void;
  onUpdate: (id: string, patch: Partial<Holding>) => void;
  onDelete: (id: string) => void;
}

const MARKET_LABELS: Record<Market, string> = { US: "United States", ZA: "South Africa", NA: "Namibia", Other: "Other" };
const marketColor: Record<string, string> = { US: "bg-ink", ZA: "bg-teal", NA: "bg-brass", Other: "bg-muted" };

export function PortfolioView({ groups, defaultCurrency, onAdd, onUpdate, onDelete }: Props) {
  const [form, setForm] = useState({
    name: "",
    market: "US" as Market,
    vehicle: VEHICLE_TYPES[0] as string,
    quantity: "",
    purchasePrice: "",
    currentPrice: "",
    currency: defaultCurrency,
    purchaseDate: new Date().toISOString().slice(0, 10),
    note: "",
  });

  function handleAdd() {
    const quantity = Number(form.quantity);
    const purchasePrice = Number(form.purchasePrice);
    const currentPrice = Number(form.currentPrice) || purchasePrice;
    if (!form.name.trim() || !quantity || !purchasePrice) return;
    onAdd({
      name: form.name.trim(),
      market: form.market,
      vehicle: form.vehicle,
      quantity,
      purchasePrice,
      currentPrice,
      currency: form.currency,
      purchaseDate: form.purchaseDate,
      note: form.note.trim(),
    });
    setForm((f) => ({ ...f, name: "", quantity: "", purchasePrice: "", currentPrice: "", note: "" }));
  }

  return (
    <div className="px-7 pb-16 pt-6">
      <h1 className="font-display text-[26px] font-semibold text-ink">Portfolio</h1>
      <p className="mt-1 flex items-start gap-1.5 text-[12.5px] text-muted">
        <Info size={13} className="mt-0.5 shrink-0" />
        Prices are entered manually — this doesn&apos;t fetch live market data. Update &quot;current price&quot; yourself to
        keep gain/loss accurate. Totals are shown per currency, never blended together.
      </p>

      <div className="mt-7 flex flex-wrap gap-6">
        <div className="w-full max-w-[360px] flex-1 rounded-lg border border-line bg-surface p-5">
          <h2 className="mb-4 font-display text-[16px] font-semibold text-ink">Add a holding</h2>
          <input
            className="mb-2.5 w-full rounded-md border border-line px-3 py-2 text-[13px]"
            placeholder="Name, e.g. 'Satrix Top 40 ETF'"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <div className="mb-2.5 flex gap-2">
            <select
              className="flex-1 rounded-md border border-line px-2 py-2 text-[13px]"
              value={form.market}
              onChange={(e) => setForm((f) => ({ ...f, market: e.target.value as Market }))}
            >
              {(Object.keys(MARKET_LABELS) as Market[]).map((m) => (
                <option key={m} value={m}>{MARKET_LABELS[m]}</option>
              ))}
            </select>
            <select
              className="flex-1 rounded-md border border-line px-2 py-2 text-[13px]"
              value={form.vehicle}
              onChange={(e) => setForm((f) => ({ ...f, vehicle: e.target.value }))}
            >
              {VEHICLE_TYPES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <div className="mb-2.5 flex gap-2">
            <input
              className="flex-1 rounded-md border border-line px-3 py-2 font-mono text-[13px] tabular-nums"
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value.replace(/[^0-9.]/g, "") }))}
            />
            <select
              className="rounded-md border border-line px-2 py-2 text-[13px]"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as Currency }))}
            >
              <option value="USD">USD</option>
              <option value="ZAR">ZAR</option>
              <option value="NAD">NAD</option>
            </select>
          </div>
          <div className="mb-2.5 flex gap-2">
            <input
              className="flex-1 rounded-md border border-line px-3 py-2 font-mono text-[13px] tabular-nums"
              placeholder="Purchase price/unit"
              value={form.purchasePrice}
              onChange={(e) => setForm((f) => ({ ...f, purchasePrice: e.target.value.replace(/[^0-9.]/g, "") }))}
            />
            <input
              className="flex-1 rounded-md border border-line px-3 py-2 font-mono text-[13px] tabular-nums"
              placeholder="Current price/unit"
              value={form.currentPrice}
              onChange={(e) => setForm((f) => ({ ...f, currentPrice: e.target.value.replace(/[^0-9.]/g, "") }))}
            />
          </div>
          <input
            type="date"
            className="mb-2.5 w-full rounded-md border border-line px-3 py-2 text-[13px]"
            value={form.purchaseDate}
            onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))}
          />
          <input
            className="mb-4 w-full rounded-md border border-line px-3 py-2 text-[13px]"
            placeholder="Note (optional)"
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          />
          <button
            onClick={handleAdd}
            disabled={!form.name.trim() || !form.quantity || !form.purchasePrice}
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-ink px-3.5 py-2.5 text-[13px] font-medium text-white disabled:opacity-40"
          >
            <Plus size={14} /> Add holding
          </button>
        </div>

        <div className="flex-1 basis-[460px]">
          {groups.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-muted">No holdings tracked yet.</div>
          ) : (
            groups.map((g) => {
              const totalMarketValue = Math.max(1, g.byMarket.reduce((s, m) => s + m.value, 0));
              return (
                <div key={g.currency} className="mb-8">
                  <div className="mb-2 text-[11px] uppercase tracking-wider text-muted">{g.currency}</div>
                  <div className="mb-3 grid grid-cols-3 gap-3">
                    <MiniStat label="Cost basis" value={formatMoney(g.totalCost, g.currency)} />
                    <MiniStat label="Market value" value={formatMoney(g.totalValue, g.currency)} />
                    <MiniStat label="Gain" value={`${g.totalGain >= 0 ? "+" : ""}${formatMoney(g.totalGain, g.currency)}`} tone={g.totalGain >= 0 ? "teal" : "brick"} />
                  </div>

                  <div className="mb-3 flex h-3 overflow-hidden rounded-full border border-line">
                    {g.byMarket.map((m) => (
                      <div
                        key={m.market}
                        className={marketColor[m.market] ?? "bg-muted"}
                        style={{ width: `${(m.value / totalMarketValue) * 100}%` }}
                        title={`${m.market}: ${formatMoney(m.value, g.currency)}`}
                      />
                    ))}
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                    <table className="w-full text-[12.5px]">
                      <thead>
                        <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
                          <th className="px-3 py-2.5">Holding</th>
                          <th className="px-3 py-2.5">Market</th>
                          <th className="px-3 py-2.5 text-right">Value</th>
                          <th className="px-3 py-2.5 text-right">Gain</th>
                          <th className="px-3 py-2.5" />
                        </tr>
                      </thead>
                      <tbody>
                        {g.rows.map((r) => (
                          <tr key={r.id} className="group border-b border-line last:border-0">
                            <td className="px-3 py-2.5">
                              <div className="text-ink">{r.name}</div>
                              <div className="text-[10.5px] text-muted">{r.vehicle}</div>
                            </td>
                            <td className="px-3 py-2.5 text-muted">{MARKET_LABELS[r.market]}</td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-ink">{formatMoney(r.marketValue, r.currency)}</td>
                            <td className={`px-3 py-2.5 text-right font-mono tabular-nums ${r.gain >= 0 ? "text-teal" : "text-brick"}`}>
                              {r.gain >= 0 ? "+" : ""}
                              {r.gainPct.toFixed(1)}%
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <button
                                onClick={() => {
                                  const next = prompt("Update current price/unit:", String(r.currentPrice));
                                  if (next && !isNaN(Number(next))) onUpdate(r.id, { currentPrice: Number(next) });
                                }}
                                className="mr-2 text-[11px] text-muted opacity-0 underline group-hover:opacity-100"
                              >
                                update price
                              </button>
                              <button onClick={() => onDelete(r.id)} className="text-muted opacity-0 transition hover:text-brick group-hover:opacity-100">
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: "teal" | "brick" }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <div className="text-[10.5px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`mt-0.5 font-mono text-[15px] font-medium tabular-nums ${tone === "teal" ? "text-teal" : tone === "brick" ? "text-brick" : "text-ink"}`}>
        {value}
      </div>
    </div>
  );
}
