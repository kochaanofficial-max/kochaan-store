import { LegalPage } from "@/components/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = { title: "Privacy policy" };
export const dynamic = "force-dynamic";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      lede="We keep the data needed to sell you a fragrance and send it to you. Nothing else."
      updated="December 2026"
      sections={[
        {
          heading: "What we collect",
          list: [
            "Order details: name, email, phone, shipping address, items, amounts and order status.",
            "Account details: email, name and a hashed password. We never store the password itself.",
            "Messages you send us by email or through a review form.",
            "Basic technical data: the cart cookie, the session cookie and your light or dark theme choice.",
          ],
          body: [],
        },
        {
          heading: "Why we use it",
          body: [
            "To take payment, pack and ship your order, send order emails and answer your questions.",
            "To keep your account, cart and wishlist working between visits.",
            "To meet tax and accounting rules.",
          ],
        },
        {
          heading: "Who we share it with",
          list: [
            "Stripe — card payments. Stripe receives your email and the order amount.",
            "Resend — order and account emails. Resend receives your email address.",
            "Hostinger — the server and database that run this website.",
          ],
          body: [
            "We do not sell your data and we do not send marketing email unless you join the private list. You can leave that list at any time by writing to us.",
          ],
        },
        {
          heading: "Cookies",
          list: [
            "kch_cart — keeps your cart between pages. Removed when the cart is emptied.",
            "Auth session cookie — keeps you signed in. Removed when you sign out.",
            "kch_theme — remembers light or dark mode.",
          ],
          body: ["We do not use advertising or third-party tracking cookies."],
        },
        {
          heading: "How long we keep it",
          body: [
            "Order and invoice records are kept for as long as tax rules require.",
            "Account data stays until you ask us to delete it. Some order records must stay, even after deletion, for accounting.",
            "Password-reset links stop working after one hour and are single use.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            `You can ask for a copy of your data, ask us to correct it, or ask us to delete your account. Write to ${SUPPORT_EMAIL} from the email on the account.`,
            "We answer within 30 days.",
          ],
        },
        {
          heading: "Security",
          body: [
            "Passwords are hashed with bcrypt. The site runs over HTTPS and the database is not open to the public internet.",
            "No system is perfect. If we ever suffer a breach that affects your data, we will tell you.",
          ],
        },
        {
          heading: "Contact",
          body: [`Questions about this policy: ${SUPPORT_EMAIL}.`],
        },
      ]}
    />
  );
}
