import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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
    default: "KOCHAAN — Rare Ouds, Attars & Extraits",
    template: "%s — KOCHAAN",
  },
  description:
    "Rare ouds, Taif rose attars and signature extraits — hand-filled in numbered editions.",
  openGraph: {
    title: "KOCHAAN — Rare Ouds, Attars & Extraits",
    description: "Hand-filled niche fragrances in numbered editions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

/**
 * Applies the saved theme before first paint so there is no light-to-dark
 * flash. Kept tiny and dependency-free on purpose; runs in <head>.
 */
const themeScript = `try{var t=localStorage.getItem("kch_theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

/**
 * Products surfaced in the navbar dropdowns. Wrapped so a cold/empty
 * database can never take the whole layout down.
 */
async function navProducts() {
  try {
    const [newArrivals, bestSellers] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        take: 4,
        select: { name: true, slug: true, category: true },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ reviews: { _count: "desc" } }, { priceCents: "desc" }],
        take: 4,
        select: { name: true, slug: true, category: true },
      }),
    ]);
    return { newArrivals, bestSellers };
  } catch {
    return { newArrivals: [], bestSellers: [] };
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const { newArrivals, bestSellers } = await navProducts();

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <Navbar
          user={session?.user ?? null}
          newArrivals={newArrivals}
          bestSellers={bestSellers}
        />
        {children}
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--card)",
              border: "1px solid var(--line)",
              color: "var(--ink)",
            },
          }}
        />
      </body>
    </html>
  );
}
