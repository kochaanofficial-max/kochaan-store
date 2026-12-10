import { LegalPage } from "@/components/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = { title: "Terms of service" };
export const dynamic = "force-dynamic";

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      lede="These terms apply when you buy from KOCHAAN. They are short on purpose."
      updated="December 2026"
      sections={[
        {
          heading: "Who we are",
          body: [
            "KOCHAAN is an independent perfume house. This website is our shop.",
            `You can reach us at ${SUPPORT_EMAIL} for anything in these terms.`,
          ],
        },
        {
          heading: "Orders",
          body: [
            "An order is an offer to buy. The contract starts when we send the confirmation email and the payment is authorised.",
            "If an item is out of stock after payment, we cancel that line and refund it in full.",
          ],
        },
        {
          heading: "Prices and payment",
          body: [
            "All prices are in Canadian dollars (CAD) and include the tax shown at checkout.",
            "Shipping is added at checkout. Coupon codes are applied before tax.",
            "Card payments are handled by Stripe. We never see or store your card number.",
          ],
        },
        {
          heading: "Coupons",
          body: [
            "One code per order. Codes cannot be combined, exchanged for cash or used after their expiry date.",
            "We can end a promotion at any time. Orders already placed keep their discount.",
          ],
        },
        {
          heading: "Your account",
          body: [
            "Keep your password private. You are responsible for orders placed from your account.",
            "Tell us at once if you think someone else has used it.",
          ],
        },
        {
          heading: "Shipping, returns and refunds",
          body: [
            "Delivery times, rates and the return window are set out in the Shipping policy and the Returns & refunds page. Those pages form part of these terms.",
          ],
        },
        {
          heading: "Product descriptions",
          body: [
            "We describe every composition as accurately as we can. Fragrance is personal: how a scent smells on your skin depends on your skin, the weather and how you wear it, and that is not a fault.",
            "Photos are of the real product. Screens show colour a little differently.",
          ],
        },
        {
          heading: "Liability",
          body: [
            "We are responsible for the product as described and for delivering it in good condition.",
            "We are not responsible for indirect losses, such as a missed event. Our total liability for an order is limited to the amount you paid for it.",
            "Nothing here removes rights you have under consumer law.",
          ],
        },
        {
          heading: "Content",
          body: [
            "The text, photographs and design of this site belong to KOCHAAN. Do not copy them for commercial use without our written permission.",
          ],
        },
        {
          heading: "Changes",
          body: [
            "We can update these terms. The version on this page applies when you place an order, and the date at the top shows when it last changed.",
          ],
        },
      ]}
    />
  );
}
