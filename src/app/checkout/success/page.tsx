import { Suspense } from "react";
import { CheckConfirmation } from "./CheckConfirmation";

export const metadata = { title: "Order Confirmed" };

export default function SuccessPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-28 text-center">
      <Suspense fallback={<p className="text-white/40">Confirming your order…</p>}>
        <CheckConfirmation />
      </Suspense>
    </main>
  );
}
