"use client";
import { useActionState, useState } from "react";
import { placeOrder } from "@/actions/orders";
import type { FormState } from "@/actions/auth";

export function CheckoutForm({ defaultName }: { defaultName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(placeOrder, undefined);
  const err = (k: string) => state?.fieldErrors?.[k];
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const kept = (k: string, d?: string) => state?.values?.[k] ?? d;
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  function useMyLocation() {
    setLocMsg(null);
    if (!navigator.geolocation) { setLocMsg("Your browser does not support location. Please type your city and pincode."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch(`/api/geocode?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
          const j = await r.json();
          if (!r.ok) setLocMsg(j.error ?? "Location lookup failed. Please type your city and pincode.");
          else { if (j.city) setCity(j.city); if (j.pincode) setPincode(j.pincode); setLocMsg(j.pincode ? "Filled from your location. You can edit both fields." : "Found your city but not the pincode. Please enter it."); }
        } catch { setLocMsg("Location lookup failed. Please type your city and pincode."); }
        setLocating(false);
      },
      (e) => { setLocMsg(e.code === 1 ? "Location permission was denied. Please type your city and pincode." : "Could not get your location. Please type your city and pincode."); setLocating(false); },
      { timeout: 10000 },
    );
  }
  const input = "w-full rounded-control border border-line-200 bg-surface px-3 py-2";
  const field = (name: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={name} name={name} required className={input} aria-invalid={!!err(name)} {...extra} />
      {err(name) && <p className="mt-1 text-sm text-danger-600">{err(name)}</p>}
    </div>
  );
  return (
    <form action={action} className="space-y-4">
      <div className="space-y-3 rounded-card border border-line-200 bg-surface p-4 shadow-card">
      <h2 className="text-lg font-bold">Delivery address</h2>
      {field("shipName", "Full name", { defaultValue: kept("shipName", defaultName), autoComplete: "name" })}
      {field("phone", "Phone (10 digits)", { inputMode: "numeric", maxLength: 10, autoComplete: "tel", defaultValue: kept("phone") })}
      {field("addressLine", "Address", { autoComplete: "street-address", defaultValue: kept("addressLine") })}
      <div className="grid grid-cols-2 gap-3">
        {field("city", "City", { autoComplete: "address-level2", value: city, onChange: (e) => setCity(e.target.value) })}
        {field("pincode", "Pincode (6 digits)", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code", value: pincode, onChange: (e) => setPincode(e.target.value) })}
      </div>
      <button type="button" onClick={useMyLocation} disabled={locating} className="rounded-control border border-brand-600 px-3 py-1.5 text-sm font-medium text-brand-600 disabled:opacity-60">{locating ? "Finding you..." : "📍 Use my location"}</button>
      {locMsg && <p role="status" className="text-sm text-ink-600">{locMsg}</p>}
      </div>
      <fieldset className="rounded-card border border-line-200 bg-surface p-4 shadow-card">
        <legend className="mb-1 text-lg font-bold">Payment</legend>
        {[["card", "Card"], ["upi", "UPI"], ["cod", "Cash on delivery"]].map(([v, l]) => (
          <label key={v} className="mr-4 inline-flex items-center gap-2"><input type="radio" name="paymentMethod" value={v} defaultChecked={v === (kept("paymentMethod") ?? "card")} /> {l}</label>
        ))}
        {err("paymentMethod") && <p className="mt-1 text-sm text-danger-600">{err("paymentMethod")}</p>}
        <p className="mt-2 rounded-control bg-brand-50 p-3 text-sm text-ink-600">Demo payment: no card details are collected and no money moves.</p>
      </fieldset>
      {state?.error && <p role="alert" className="rounded-control bg-red-50 p-3 text-sm text-danger-600">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-control bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700 disabled:opacity-60">
        {pending ? "Placing your order..." : "Pay and place order"}
      </button>
    </form>
  );
}
