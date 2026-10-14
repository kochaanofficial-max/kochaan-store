import Link from "next/link";
import { LogoFull } from "./Brand";

export function Footer() {
  return (
    <footer className="border-t border-white/8 bg-[#08080a]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <LogoFull className="w-28 rounded-xl" />
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/45">
            Rare ouds, rose attars and signature extraits — hand-filled in numbered editions for
            those who wear ambition.
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">Shop</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/60">
            <li><Link className="hover:text-primary" href="/shop">All Fragrances</Link></li>
            <li><Link className="hover:text-primary" href="/shop?category=Oud">Oud</Link></li>
            <li><Link className="hover:text-primary" href="/shop?category=Attar">Attars</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-white/40 uppercase">House</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/60">
            <li><Link className="hover:text-primary" href="/about">The Atelier</Link></li>
            <li><Link className="hover:text-primary" href="/account">Account</Link></li>
            <li><Link className="hover:text-primary" href="/orders">My Orders</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-white/30">
        © {new Date().getFullYear()} KOCHAAN · Shop Smart. Live Better.
      </div>
    </footer>
  );
}
