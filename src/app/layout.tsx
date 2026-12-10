import type { Metadata, Viewport } from "next";
import { Archivo, Bodoni_Moda, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import "./globals.css";

const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display-loaded",
  display: "swap",
});

const body = Archivo({
  subsets: ["latin"],
  variable: "--font-body-loaded",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KOCHAAN — Rare Ouds, Attars & Extraits",
    template: "%s — KOCHAAN",
  },
  description:
    "Rare ouds, Taif rose attars and signature extraits — distilled slowly, filled and numbered by hand in the atelier.",
  openGraph: {
    title: "KOCHAAN — Rare Ouds, Attars & Extraits",
    description: "Hand-filled niche fragrances in numbered editions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1efe9" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0c0a" },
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
        select: { name: true, slug: true, category: true, imageKey: true },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ reviews: { _count: "desc" } }, { priceCents: "desc" }],
        take: 4,
        select: { name: true, slug: true, category: true, imageKey: true },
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
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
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
        <GoogleAnalytics />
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
