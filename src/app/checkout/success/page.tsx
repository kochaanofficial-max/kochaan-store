import { CheckConfirmation } from "./CheckConfirmation";

export const metadata = { title: "Order Confirmed" };

/**
 * The order number is read here on the server and handed down as a plain prop.
 * Reading it with `useSearchParams()` instead left this route hanging on its
 * Suspense fallback ("Confirming your order…") — the streamed boundary never
 * resolved on the client, so the customer never saw their confirmation.
 */
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order = "" } = await searchParams;

  return (
    <main className="mx-auto max-w-2xl px-5 py-28 text-center">
      <CheckConfirmation orderNumber={order} />
    </main>
  );
}
