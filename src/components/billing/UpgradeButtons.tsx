"use client";
import { useState } from "react";
import { PLANS } from "@/lib/plans";

async function openBilling(priceId?: string) {
  const r = await fetch("/api/billing/portal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priceId }),
  });
  if (!r.ok) throw new Error("Failed to open billing");
  const { url } = await r.json();
  window.location.href = url;
}

export function UpgradeButtons() {
  const [loading, setLoading] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => {
          setLoading("pro_m");
          openBilling(PLANS.pro.prices.monthly);
        }}
        disabled={!!loading}
      >
        {loading === "pro_m" ? "Opening…" : "Go Pro — Monthly"}
      </button>
      <button
        onClick={() => {
          setLoading("pro_y");
          openBilling(PLANS.pro.prices.yearly);
        }}
        disabled={!!loading}
      >
        {loading === "pro_y" ? "Opening…" : "Go Pro — Yearly"}
      </button>
      <button
        onClick={() => {
          setLoading("biz_m");
          openBilling(PLANS.business.prices.monthly);
        }}
        disabled={!!loading}
      >
        {loading === "biz_m" ? "Opening…" : "Business — Monthly"}
      </button>
      <button
        onClick={() => {
          setLoading("biz_y");
          openBilling(PLANS.business.prices.yearly);
        }}
        disabled={!!loading}
      >
        {loading === "biz_y" ? "Opening…" : "Business — Yearly"}
      </button>
    </div>
  );
}
