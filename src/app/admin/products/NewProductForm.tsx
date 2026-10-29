"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

const CATEGORIES = ["Oud", "Rose", "Attar", "Extrait"];

const CONCENTRATIONS = [
  "Extrait de Parfum",
  "Eau de Parfum",
  "Eau de Toilette",
  "Attar Oil",
];

/** No file upload in this build — products reuse the two supplied photos. */
const IMAGES = [
  { value: "/products/kochaan-black.jpg", label: "Black packaging photo" },
  { value: "/products/kochaan-cream.jpg", label: "Cream packaging photo" },
  { value: "", label: "No photo (bottle illustration)" },
];

interface FormState {
  name: string;
  subtitle: string;
  category: string;
  concentration: string;
  sizeMl: string;
  price: string;
  compareAt: string;
  stock: string;
  imageKey: string;
  description: string;
  notesTop: string;
  notesHeart: string;
  notesBase: string;
  tags: string;
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
}

const EMPTY: FormState = {
  name: "",
  subtitle: "",
  category: CATEGORIES[0],
  concentration: CONCENTRATIONS[0],
  sizeMl: "100",
  price: "",
  compareAt: "",
  stock: "20",
  imageKey: IMAGES[0].value,
  description: "",
  notesTop: "",
  notesHeart: "",
  notesBase: "",
  tags: "",
  isActive: true,
  isFeatured: false,
  isBestSeller: false,
};

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="eyebrow">{children}</span>
);

export function NewProductForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<FormState>(EMPTY);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setF((prev) => ({ ...prev, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          sizeMl: Number(f.sizeMl),
          priceCents: Math.round(Number(f.price) * 100),
          compareAtCents: f.compareAt ? Math.round(Number(f.compareAt) * 100) : 0,
          stock: Number(f.stock),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not create product");
        return;
      }
      toast.success(`${data.product.name} created · /product/${data.product.slug}`);
      setF(EMPTY);
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-gold px-5 py-2.5 text-xs">
        <Plus className="size-4" />
        New product
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="card mt-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">New composition</p>
          <h2 className="font-display mt-2 text-2xl font-semibold">Add a product</h2>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={() => setOpen(false)}
          className="text-faint transition-colors hover:text-gold"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="block md:col-span-2">
          <Label>Name</Label>
          <input
            required
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Royal Rose Extrait"
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Subtitle</Label>
          <input
            value={f.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
            placeholder="Taif · Smoked Saffron"
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Category</Label>
          <select
            value={f.category}
            onChange={(e) => set("category", e.target.value)}
            className="field mt-2"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <Label>Concentration</Label>
          <select
            value={f.concentration}
            onChange={(e) => set("concentration", e.target.value)}
            className="field mt-2"
          >
            {CONCENTRATIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <Label>Photo</Label>
          <select
            value={f.imageKey}
            onChange={(e) => set("imageKey", e.target.value)}
            className="field mt-2"
          >
            {IMAGES.map((i) => (
              <option key={i.label} value={i.value}>
                {i.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <Label>Size (ml)</Label>
          <input
            required
            inputMode="numeric"
            value={f.sizeMl}
            onChange={(e) => set("sizeMl", e.target.value.replace(/\D/g, ""))}
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Price ($)</Label>
          <input
            required
            inputMode="decimal"
            value={f.price}
            onChange={(e) => set("price", e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="289"
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Compare-at ($, optional)</Label>
          <input
            inputMode="decimal"
            value={f.compareAt}
            onChange={(e) => set("compareAt", e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="320"
            className="field mt-2"
          />
        </label>

        <label className="block md:col-span-3">
          <Label>Description</Label>
          <textarea
            required
            rows={3}
            value={f.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What it smells like, how it wears, how it is finished…"
            className="field mt-2 resize-y"
          />
        </label>

        <label className="block">
          <Label>Top notes</Label>
          <input
            value={f.notesTop}
            onChange={(e) => set("notesTop", e.target.value)}
            placeholder="Saffron, Pink Pepper"
            className="field mt-2"
          />
        </label>
        <label className="block">
          <Label>Heart notes</Label>
          <input
            value={f.notesHeart}
            onChange={(e) => set("notesHeart", e.target.value)}
            placeholder="Taif Rose"
            className="field mt-2"
          />
        </label>
        <label className="block">
          <Label>Base notes</Label>
          <input
            value={f.notesBase}
            onChange={(e) => set("notesBase", e.target.value)}
            placeholder="Oud, Amber, Vanilla"
            className="field mt-2"
          />
        </label>

        <label className="block md:col-span-3">
          <Label>Tags (comma separated)</Label>
          <input
            value={f.tags}
            onChange={(e) => set("tags", e.target.value)}
            placeholder="smoky, woody, evening"
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Stock</Label>
          <input
            required
            inputMode="numeric"
            value={f.stock}
            onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))}
            className="field mt-2"
          />
        </label>

        {/* placement */}
        <div className="md:col-span-2">
          <Label>Sections</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => set("isFeatured", !f.isFeatured)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                f.isFeatured
                  ? "border-gold/50 bg-gold-soft text-gold"
                  : "border-line bg-sunken text-muted hover:border-gold/40"
              }`}
            >
              {f.isFeatured ? "✓ " : ""}New Arrivals + Hero
            </button>
            <button
              type="button"
              onClick={() => set("isBestSeller", !f.isBestSeller)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                f.isBestSeller
                  ? "border-gold/50 bg-gold-soft text-gold"
                  : "border-line bg-sunken text-muted hover:border-gold/40"
              }`}
            >
              {f.isBestSeller ? "✓ " : ""}Best Sellers
            </button>
            <button
              type="button"
              onClick={() => set("isActive", !f.isActive)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                f.isActive
                  ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300"
                  : "border-line bg-sunken text-muted hover:border-gold/40"
              }`}
            >
              {f.isActive ? "Live in shop" : "Hidden from shop"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-faint">
            Live products always appear in Shop, their category page and search. Sections place
            them on the homepage.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-gold px-6 py-3 text-xs">
          {busy ? "Creating…" : "Create product"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-outline px-6 py-3 text-xs"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
