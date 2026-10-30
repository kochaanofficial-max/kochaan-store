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

/** Product photos: the two supplied shots, or an upload (see /api/admin/products/upload). */
const IMAGES = [
  { value: "/products/kochaan-black.jpg", label: "Brand photo — black packaging" },
  { value: "/products/kochaan-cream.jpg", label: "Brand photo — cream packaging" },
  { value: "", label: "No photo (bottle illustration)" },
];

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 5 * 1024 * 1024;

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
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setF((prev) => ({ ...prev, [k]: v }));

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0] ?? null;
    if (!chosen) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!ACCEPTED.includes(chosen.type)) {
      toast.error("JPEG, PNG, WebP or AVIF only");
      e.target.value = "";
      return;
    }
    if (chosen.size > MAX_BYTES) {
      toast.error("Image must be under 5 MB");
      e.target.value = "";
      return;
    }
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(chosen);
    });
    setFile(chosen);
  }

  function clearFile() {
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setFile(null);
  }

  /** Uploads the chosen file first; returns its URL, or null on failure. */
  async function uploadPhoto(): Promise<string | null> {
    if (!file) return f.imageKey;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/products/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      toast.error(data.message ?? "Could not upload the image");
      return null;
    }
    return data.imageKey as string;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const imageKey = await uploadPhoto();
      if (imageKey === null && file) return; // upload failed — toast already shown

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          imageKey,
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
      clearFile();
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

        <div className="md:col-span-3">
          <Label>Product photo</Label>
          <div className="mt-2 flex flex-wrap items-start gap-4">
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-line bg-sunken">
              {preview || f.imageKey ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview ?? f.imageKey}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[10px] font-bold text-faint uppercase">None</span>
              )}
            </div>

            <div className="min-w-64 flex-1">
              <input
                type="file"
                accept={ACCEPTED.join(",")}
                onChange={onFileChange}
                className="field w-full text-xs file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-gold-soft file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-gold"
              />
              <p className="mt-1.5 text-[11px] text-faint">
                JPEG, PNG, WebP or AVIF · up to 5 MB
                {file && (
                  <>
                    {" "}
                    · <span className="text-gold">{file.name}</span>{" "}
                    <button
                      type="button"
                      onClick={clearFile}
                      className="font-bold underline hover:text-gold"
                    >
                      remove
                    </button>
                  </>
                )}
              </p>

              <label className="mt-3 block">
                <span className="text-[10px] font-bold tracking-wider text-faint uppercase">
                  …or use a brand photo
                </span>
                <select
                  value={f.imageKey}
                  onChange={(e) => set("imageKey", e.target.value)}
                  disabled={Boolean(file)}
                  className="field mt-1.5 disabled:opacity-50"
                >
                  {IMAGES.map((i) => (
                    <option key={i.label} value={i.value}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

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
