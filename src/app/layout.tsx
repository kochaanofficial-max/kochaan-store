import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { auth } from "@/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { IntroGate } from "@/components/IntroGate";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display-loaded",
});

const body = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body-loaded",
});

export const metadata: Metadata = {
  title: {
    default: "KOCHAAN — Shop Smart. Live Better.",
    template: "%s — KOCHAAN",
  },
  description:
    "Rare ouds, rose attars and signature extraits — hand-filled in numbered editions. Shop smart. Live better.",
  openGraph: {
    title: "KOCHAAN — Shop Smart. Live Better.",
    description: "Hand-filled niche fragrances in numbered editions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="film-grain min-h-screen antialiased">
        <IntroGate>
          <Navbar user={session?.user ?? null} />
          {children}
          <Footer />
        </IntroGate>
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "#0d0d0f",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#f3ede6",
            },
          }}
        />
      </body>
    </html>
  );
}
