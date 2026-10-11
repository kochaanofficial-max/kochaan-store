"use client";

import { useSyncExternalStore, useCallback, useState } from "react";
import { IntroSequence } from "@/components/IntroSequence";

const SEEN_KEY = "kch_intro_seen";

/** Read whether the intro already played this session. */
function readSeen(): boolean {
  return typeof window !== "undefined" && sessionStorage.getItem(SEEN_KEY) === "1";
}

function subscribe(onStoreChange: () => void) {
  // sessionStorage is write-only from here; no cross-tab events needed.
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

/**
 * Plays the cinematic intro once per browser session. On repeat visits within
 * the same session it renders children immediately. Mounts the intro as a
 * fixed overlay above the app so the page beneath is already interactive.
 *
 * `useSyncExternalStore` reads sessionStorage during render (SSR snapshot is
 * `false`), so there's no setState-in-effect and no flash of content.
 */
export function IntroGate({ children }: { children: React.ReactNode }) {
  const seen = useSyncExternalStore(subscribe, readSeen, () => false);
  // Local dismissal so the overlay can animate out before unmounting.
  const [dismissed, setDismissed] = useState(false);

  const handleFinish = useCallback(() => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setDismissed(true);
  }, []);

  const showIntro = !seen && !dismissed;

  return (
    <>
      {showIntro && <IntroSequence onFinish={handleFinish} />}
      {children}
    </>
  );
}
