"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { Holding, Transaction } from "./types";
import { computeExpensesByCategory, computeTotalsByCurrency } from "./calculations";

const STORAGE_KEYS = {
  transactions: "topgmoney:transactions",
  holdings: "topgmoney:holdings",
};

export function useFinanceStore() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.transactions);
      if (raw) setTransactions(JSON.parse(raw));
    } catch {
      /* start empty */
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.holdings);
      if (raw) setHoldings(JSON.parse(raw));
    } catch {
      /* start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.holdings, JSON.stringify(holdings));
  }, [holdings, loaded]);

  const addTransaction = useCallback((data: Omit<Transaction, "id">) => {
    setTransactions((prev) => [{ ...data, id: uuid() }, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addHolding = useCallback((data: Omit<Holding, "id">) => {
    setHoldings((prev) => [{ ...data, id: uuid() }, ...prev]);
  }, []);

  const updateHolding = useCallback((id: string, patch: Partial<Holding>) => {
    setHoldings((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const deleteHolding = useCallback((id: string) => {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const totalsByCurrency = useMemo(() => computeTotalsByCurrency(transactions), [transactions]);

  const expensesByCategory = useMemo(() => computeExpensesByCategory(transactions), [transactions]);

  const portfolioByCurrency = useMemo(() => {
    const currencies = Array.from(new Set(holdings.map((h) => h.currency)));
    return currencies.map((currency) => {
      const rows = holdings
        .filter((h) => h.currency === currency)
        .map((h) => ({
          ...h,
          costBasis: h.quantity * h.purchasePrice,
          marketValue: h.quantity * h.currentPrice,
          gain: h.quantity * (h.currentPrice - h.purchasePrice),
          gainPct: h.purchasePrice > 0 ? ((h.currentPrice - h.purchasePrice) / h.purchasePrice) * 100 : 0,
        }));
      const byMarket = new Map<string, number>();
      rows.forEach((r) => byMarket.set(r.market, (byMarket.get(r.market) ?? 0) + r.marketValue));
      return {
        currency,
        rows,
        totalCost: rows.reduce((s, r) => s + r.costBasis, 0),
        totalValue: rows.reduce((s, r) => s + r.marketValue, 0),
        totalGain: rows.reduce((s, r) => s + r.gain, 0),
        byMarket: Array.from(byMarket.entries()).map(([market, value]) => ({ market, value })),
      };
    });
  }, [holdings]);

  return {
    transactions,
    holdings,
    addTransaction,
    deleteTransaction,
    addHolding,
    updateHolding,
    deleteHolding,
    totalsByCurrency,
    expensesByCategory,
    portfolioByCurrency,
    loaded,
  };
}
