"use client";

import { useState } from "react";
import { today, addDays } from "@/lib/availability";

const REGIONS = [
  "Any Region",
  "Grampians",
  "Otway Ranges",
  "Alpine Region",
  "Gippsland",
  "Mornington Peninsula",
  "Yarra Ranges",
  "Murray Region",
  "Far East Gippsland",
];

type FormState = "idle" | "submitting" | "success" | "error";

export default function WatchForm() {
  const defaultCheckin = addDays(today(), 7);
  const defaultCheckout = addDays(today(), 9);

  const [email, setEmail] = useState("");
  const [checkin, setCheckin] = useState(defaultCheckin);
  const [checkout, setCheckout] = useState(defaultCheckout);
  const [minNights, setMinNights] = useState(2);
  const [region, setRegion] = useState("Any Region");
  const [dogFriendly, setDogFriendly] = useState(false);
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("submitting");
    setError("");

    try {
      const res = await fetch("/api/watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          checkin,
          checkout,
          min_nights: minNights,
          dog_friendly: dogFriendly,
          regions: region !== "Any Region" ? region : "",
        }),
      });

      if (res.ok) {
        setState("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error || "Something went wrong. Try again.");
        setState("error");
      }
    } catch {
      setError("Network error. Please try again.");
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div className="text-center py-8">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="font-display font-semibold text-xl text-forest-800 mb-2">
          Watch alert set!
        </h2>
        <p className="text-bark-500 text-sm max-w-sm mx-auto">
          We&apos;ll email <strong>{email}</strong> when sites matching your criteria become available.
        </p>
        <button
          className="btn-secondary mt-6 text-sm"
          onClick={() => {
            setState("idle");
            setEmail("");
          }}
        >
          Set another alert
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-semibold text-bark-700 mb-1.5">
          Email address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="input-field"
          required
        />
        <p className="text-xs text-bark-400 mt-1">We&apos;ll only email when we find something.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            From date
          </label>
          <input
            type="date"
            value={checkin}
            min={today()}
            onChange={(e) => {
              setCheckin(e.target.value);
              if (e.target.value >= checkout) setCheckout(addDays(e.target.value, minNights));
            }}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            To date
          </label>
          <input
            type="date"
            value={checkout}
            min={addDays(checkin, 1)}
            onChange={(e) => setCheckout(e.target.value)}
            className="input-field"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-bark-700 mb-1.5">
          Minimum nights needed
        </label>
        <select
          value={minNights}
          onChange={(e) => setMinNights(Number(e.target.value))}
          className="input-field"
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>{n} night{n !== 1 ? "s" : ""}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-bark-700 mb-1.5">
          Region (optional)
        </label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="input-field"
        >
          {REGIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={dogFriendly}
          onClick={() => setDogFriendly(!dogFriendly)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
            dogFriendly ? "bg-forest-600" : "bg-bark-200"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
              dogFriendly ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <label className="text-sm font-medium text-bark-700 cursor-pointer" onClick={() => setDogFriendly(!dogFriendly)}>
          🐕 Dog-friendly sites only
        </label>
      </div>

      {state === "error" && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={state === "submitting"}
        className="btn-primary w-full justify-center py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {state === "submitting" ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Setting alert...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            Set Watch Alert
          </>
        )}
      </button>
    </form>
  );
}
