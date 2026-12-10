import { LegalPage } from "@/components/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = { title: "Shipping policy" };
export const dynamic = "force-dynamic";

export default function ShippingPage() {
  return (
    <LegalPage
      title="Shipping policy"
      lede="Every order is packed by hand in kraft paper. Here is how long it takes, what it costs and how you follow it."
      updated="December 2026"
      sections={[
        {
          heading: "Dispatch time",
          body: [
            "Orders placed before 2 pm are packed the same working day. Everything else leaves the atelier within 1–2 working days.",
            "Each flacon is checked, wrapped and sealed before it goes into the kraft box, so a large order can take one extra day.",
          ],
        },
        {
          heading: "Rates",
          list: [
            "Standard shipping: CA$12 flat, in Canada and the United States.",
            "Free standard shipping on orders of CA$150 and more, after any discount.",
            "Express shipping: CA$37 flat. Express is never free.",
            "Tax is added at checkout at the rate shown on the order summary.",
          ],
          body: [],
        },
        {
          heading: "Delivery time",
          body: [
            "Canada: 3–7 working days after dispatch. United States: 5–10 working days.",
            "International orders: 7–14 working days. Customs checks can add more time, and any duty or import tax is paid by the receiver.",
          ],
        },
        {
          heading: "Tracking",
          body: [
            "A tracking number is added to your order when it ships. You get an email at that moment.",
            "You can also open Track my order and enter the email you used at checkout. Signed-in customers see the same page under Orders.",
          ],
        },
        {
          heading: "Wrong address or lost parcel",
          body: [
            `Check the address on your confirmation email. If it is wrong, write to ${SUPPORT_EMAIL} as soon as you can; we can change it only before dispatch.`,
            "If tracking shows no movement for 10 working days, contact us and we will open a claim with the carrier and send a replacement once the claim is accepted.",
          ],
        },
        {
          heading: "Questions",
          body: [`Write to ${SUPPORT_EMAIL} with your order number. We answer within one working day.`],
        },
      ]}
    />
  );
}
