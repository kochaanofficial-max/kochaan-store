"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Save, Trash2 } from "lucide-react";
import type { Product } from "@prisma/client";

const CATEGORIES = ["Oud", "Rose", "Attar", "Extrait"];

const CONCENTRATIONS = [
  "Extrait de Parfum",
  "Eau de Parfum",
  "Eau de Toilette",
  "Attar Oil",
];

const IMAGES = [
  { value: "/products/kochaan-black.jpg", label: "Brand photo — black packaging" },
  { value: "/products/kochaan-cream.jpg", label: "Brand photo — cream packaging" },
  { value: "", label: "No photo (bottle illustration)" },
];

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 5 * 1024 * 1024;

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="eyebrow">{children}</span>
);

export function ProductEditForm({ product }: { product: Product }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const [f, setF] = useState({
    name: product.name,
    slug: product.slug,
    subtitle: product.subtitle ?? "",
    category: product.category,
    concentration: product.concentration,
    sizeMl: String(product.sizeMl),
    price: (product.priceCents / 100).toFixed(2),
    compareAt: product.compareAtCents ? (product.compareAtCents / 100).toFixed(2) : "",
    stock: String(product.stock),
    imageKey: product.imageKey ?? IMAGES[0].value,
    description: product.description,
    notesTop: product.notesTop ?? "",
    notesHeart: product.notesHeart ?? "",
    notesBase: product.notesBase ?? "",
    tags: product.tags ?? "",
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isBestSeller: product.isBestSeller,
  });

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) =>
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
      if (imageKey === null && file) return;

      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not save the product");
        return;
      }
      toast.success(`${data.product.name} saved`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not delete the product");
        return;
      }
      toast.success(`${product.name} deleted`);
      router.push("/admin/products");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mt-8 p-6">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block md:col-span-2">
          <Label>Name</Label>
          <input
            required
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Slug</Label>
          <input
            value={f.slug}
            onChange={(e) => set("slug", e.target.value)}
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Subtitle</Label>
          <input
            value={f.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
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
                <img src={preview ?? f.imageKey} alt="" className="h-full w-full object-cover" />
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
            className="field mt-2"
          />
        </label>

        <label className="block">
          <Label>Compare-at ($, optional)</Label>
          <input
            inputMode="decimal"
            value={f.compareAt}
            onChange={(e) => set("compareAt", e.target.value.replace(/[^\d.]/g, ""))}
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
            className="field mt-2 resize-y"
          />
        </label>

        <label className="block">
          <Label>Top notes</Label>
          <input
            value={f.notesTop}
            onChange={(e) => set("notesTop", e.target.value)}
            className="field mt-2"
          />
        </label>
        <label className="block">
          <Label>Heart notes</Label>
          <input
            value={f.notesHeart}
            onChange={(e) => set("notesHeart", e.target.value)}
            className="field mt-2"
          />
        </label>
        <label className="block">
          <Label>Base notes</Label>
          <input
            value={f.notesBase}
            onChange={(e) => set("notesBase", e.target.value)}
            className="field mt-2"
          />
        </label>

        <label className="block md:col-span-2">
          <Label>Tags (comma separated)</Label>
          <input
            value={f.tags}
            onChange={(e) => set("tags", e.target.value)}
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

        <div className="md:col-span-3">
          <Label>Placement</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => set("isFeatured", !f.isFeatured)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                f.isFeatured
                  ? "border-gold/50 bg-gold-soft text-gold"
                  : "border-line bg-sunken text-muted"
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
                  : "border-line bg-sunken text-muted"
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
                  : "border-line bg-sunken text-muted"
              }`}
            >
              {f.isActive ? "Live in shop" : "Hidden from shop"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button type="submit" disabled={busy} className="btn-gold px-6 py-3 text-xs">
          <Save className="size-4" />
          {busy ? "Saving…" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="btn-outline px-6 py-3 text-xs"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={remove}
          className="ml-auto flex items-center gap-2 text-xs font-bold text-faint transition-colors hover:text-red-600 dark:hover:text-red-400"
        >
          <Trash2 className="size-4" />
          Delete product
        </button>
      </div>
    </form>
  );
}
