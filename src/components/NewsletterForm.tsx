"use client";

import { useState } from "react";

/** Footer newsletter: posts to /api/newsletter and confirms inline. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState("done");
        setMessage("You're on the list — your 10% code is on its way.");
        setEmail("");
      } else {
        setState("error");
        setMessage(data.message || "Could not subscribe. Please try again.");
      }
    } catch {
      setState("error");
      setMessage("Network error — please try again.");
    }
  }

  if (state === "done") {
    return (
      <p
        role="status"
        className="flex min-h-[46px] w-full max-w-md items-center rounded-[3px] border border-gold/50 bg-gold-soft px-5 text-sm font-semibold text-gold"
      >
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="Enter your email address"
          aria-label="Email"
          className="field min-w-0 flex-1"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn-gold shrink-0 px-7 disabled:opacity-60"
        >
          {state === "busy" ? "…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400">
          {message}
        </p>
      )}
    </form>
  );
}
