import { LegalPage } from "@/components/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = { title: "Returns & refunds" };
export const dynamic = "force-dynamic";

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Returns & refunds"
      lede="Fragrance is a personal purchase. If the bottle is not right for you, tell us within 14 days and we will help."
      updated="December 2026"
      sections={[
        {
          heading: "The 14-day window",
          body: [
            "You can return an order within 14 days of delivery.",
            "For hygiene reasons the bottle must be unopened and the seal unbroken. Opened bottles cannot be resold and are not accepted, unless the fragrance is faulty.",
          ],
        },
        {
          heading: "Damaged or wrong item",
          body: [
            `Write to ${SUPPORT_EMAIL} within 48 hours of delivery with your order number and a photo of the parcel and the bottle.`,
            "We send a replacement at our cost, or refund you in full if the item is out of stock. You do not pay return shipping in this case.",
          ],
        },
        {
          heading: "How to start a return",
          body: [
            `Email ${SUPPORT_EMAIL} with your order number and the reason. We reply with the return address and a reference.`,
            "Pack the box and bottle as you received them, with the kraft wrapping and seal intact.",
            "Send the parcel with a tracked service and keep the receipt until the refund is complete.",
          ],
        },
        {
          heading: "Refund timing",
          body: [
            "We inspect the parcel within 2 working days of arrival and approve the refund the same day.",
            "The money returns to the card you paid with, usually in 5–10 working days. Your bank sets the exact date.",
            "Return shipping is paid by you unless the fault was ours.",
          ],
        },
        {
          heading: "Exchanges",
          body: [
            "We do not run a direct exchange. Return the item for a refund and place a new order, so you get the fastest delivery.",
          ],
        },
        {
          heading: "Cancelling before dispatch",
          body: [
            `Orders that have not shipped can be cancelled for a full refund. Email ${SUPPORT_EMAIL} with the order number as soon as you can.`,
            "Once an order is with the carrier, the return steps above apply.",
          ],
        },
      ]}
    />
  );
}
