"use client";

import { useState } from "react";
import { saveFeedback } from "@/lib/engagement";

export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");

  function reset() {
    setSubmitted(false);
    setRating(0);
    setHover(0);
    setText("");
    setEmail("");
  }

  function close() {
    setOpen(false);
    // Clear after the modal animates out so the next open is fresh.
    setTimeout(reset, 200);
  }

  function submit() {
    if (rating === 0 && text.trim() === "") return;
    saveFeedback({
      rating,
      text: text.trim(),
      email: email.trim() || undefined,
    });
    setSubmitted(true);
  }

  const canSubmit = rating > 0 || text.trim().length > 0;

  return (
    <>
      {/* Floating launcher */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-accent/30 transition-transform hover:scale-105"
        aria-label="Send feedback"
      >
        <span className="text-base">💬</span>
        <span className="hidden sm:inline">Feedback</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={close}
        >
          <div
            className="animate-pop w-full max-w-md rounded-2xl border border-border bg-panel p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {submitted ? (
              <div className="py-6 text-center">
                <div className="mb-3 text-4xl">🙌</div>
                <h2 className="text-lg font-black">Thank you!</h2>
                <p className="mt-1 text-sm text-muted">
                  Your feedback helps us make EndpointOps better.
                </p>
                <button
                  onClick={close}
                  className="mt-5 w-full rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2.5 text-sm font-bold text-white hover:opacity-90"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-black">Send feedback</h2>
                    <p className="text-xs text-muted">
                      How is your training going?
                    </p>
                  </div>
                  <button
                    onClick={close}
                    className="rounded-lg border border-border px-2 py-1 text-xs text-muted hover:bg-panel-2"
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>

                {/* Rating */}
                <div className="mb-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">
                    Rating
                  </label>
                  <div
                    className="flex gap-1"
                    onMouseLeave={() => setHover(0)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onMouseEnter={() => setHover(n)}
                        onClick={() => setRating(n)}
                        className="text-2xl transition-transform hover:scale-110"
                        style={{
                          filter:
                            (hover || rating) >= n
                              ? "none"
                              : "grayscale(1)",
                          opacity: (hover || rating) >= n ? 1 : 0.4,
                        }}
                        aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      >
                        ⭐
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text */}
                <div className="mb-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">
                    Your feedback
                  </label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    placeholder="What's working well? What could be better?"
                    className="w-full resize-none rounded-xl border border-border bg-panel-2 px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                </div>

                {/* Email (optional) */}
                <div className="mb-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">
                    Email{" "}
                    <span className="font-normal lowercase text-muted/70">
                      (optional)
                    </span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-border bg-panel-2 px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <button
                  onClick={submit}
                  disabled={!canSubmit}
                  className="w-full rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Submit feedback →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
