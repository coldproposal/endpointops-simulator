"use client";

import { useEffect, useState } from "react";
import { loadBeta, subscribeBeta } from "@/lib/engagement";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function BetaSignup() {
  const [email, setEmail] = useState("");
  const [count, setCount] = useState(0);
  const [joinedEmail, setJoinedEmail] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setCount(loadBeta().emails.length);
  }, []);

  function subscribe() {
    if (!isValidEmail(email)) {
      setError(true);
      return;
    }
    const { count: newCount } = subscribeBeta(email);
    setCount(newCount);
    setJoinedEmail(email.trim());
    setError(false);
  }

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/10 to-accent-2/10 p-4">
      {joinedEmail ? (
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <div className="text-sm font-bold text-foreground">
              You&apos;re in!
            </div>
            <div className="text-xs text-muted">
              We&apos;ll send new scenarios to{" "}
              <span className="font-semibold text-accent">{joinedEmail}</span>.
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base">🚀</span>
              <h3 className="text-sm font-bold text-foreground">
                Join the Beta — Get new scenarios and updates
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {count > 0
                ? `${count.toLocaleString()} engineer${count === 1 ? " has" : "s have"} joined`
                : "Be the first to get fresh tickets in your inbox"}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-1">
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && subscribe()}
                placeholder="you@company.com"
                className="w-full rounded-xl border bg-panel-2 px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none sm:w-56"
                style={{
                  borderColor: error ? "var(--error)" : "var(--border)",
                }}
              />
              <button
                onClick={subscribe}
                className="shrink-0 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
              >
                Subscribe
              </button>
            </div>
            {error && (
              <span className="text-[11px] text-error">
                Enter a valid email address.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
