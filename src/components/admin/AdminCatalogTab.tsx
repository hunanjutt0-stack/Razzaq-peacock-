import { useState, type ChangeEvent, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import {
  compressImageToDataUrl,
  deleteCatalogListing,
  formatFirestoreError,
  formatPKR,
  saveCatalogListing,
  seedDefaultCatalog,
  toggleListingStock,
} from "../../lib/firestore";
import {
  BLOODLINE_OPTIONS,
  CATALOG_CATEGORIES,
  type BloodlineType,
  type CatalogCategory,
  type CatalogCollectionName,
  type CatalogListing,
} from "../../types/admin";

interface AdminCatalogTabProps {
  collectionsItems: CatalogListing[];
  listingsItems: CatalogListing[];
  adminEmail: string;
}

const EMPTY_FORM = {
  name: "",
  category: "Peafowl" as CatalogCategory,
  bloodline: "Indian Blue" as BloodlineType,
  pricePKR: 35000,
  priceRangeLabel: "",
  stockQty: 3,
  inStock: true,
  description: "",
  imageUrl: "",
  featured: false,
  ageStage: "",
  origin: "Sangla Hill Sanctuary",
};

export function AdminCatalogTab({
  collectionsItems,
  listingsItems,
  adminEmail,
}: AdminCatalogTabProps) {
  const [activeCollection, setActiveCollection] = useState<CatalogCollectionName>("collections");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogListing | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CatalogListing | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const listings = activeCollection === "collections" ? collectionsItems : listingsItems;
  const editingId = editingItem?.id || null;

  const openAdd = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEdit = (item: CatalogListing) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      bloodline: item.bloodline,
      pricePKR: item.pricePKR,
      priceRangeLabel: item.priceRangeLabel || "",
      stockQty: item.stockQty,
      inStock: item.inStock,
      description: item.description,
      imageUrl: item.imageUrl,
      featured: item.featured,
      ageStage: item.ageStage || "",
      origin: item.origin || "Sangla Hill Sanctuary",
    });
    setFeedback(null);
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.72);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to process image upload.",
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFeedback({ type: "err", text: "Please enter a listing name." });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await saveCatalogListing(
        {
          name: form.name.trim(),
          category: form.category,
          bloodline: form.bloodline,
          pricePKR: Math.max(0, Number(form.pricePKR) || 0),
          priceRangeLabel: form.priceRangeLabel.trim(),
          stockQty: Math.max(0, Number(form.stockQty) || 0),
          inStock: form.inStock,
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim(),
          featured: form.featured,
          ageStage: form.ageStage.trim(),
          origin: form.origin.trim(),
        },
        editingId,
        adminEmail,
        {
          collectionName: activeCollection,
          previousPricePKR: editingItem?.pricePKR,
        },
      );
      setFeedback({
        type: "ok",
        text: editingId
          ? `Updated "${form.name}" in ${activeCollection}.`
          : `Added "${form.name}" to ${activeCollection}.`,
      });
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (err) {
      console.error(`[AdminCatalogTab] save error (${activeCollection}):`, err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to save listing."),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStock = async (item: CatalogListing) => {
    setBusy(true);
    setFeedback(null);
    try {
      await toggleListingStock(item, adminEmail, activeCollection);
      setFeedback({
        type: "ok",
        text: `"${item.name}" (${activeCollection}) marked ${item.inStock ? "Sold Out" : "In Stock"}.`,
      });
    } catch (err) {
      console.error(`[AdminCatalogTab] stock toggle error (${activeCollection}):`, err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Could not toggle stock status."),
      });
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async (item: CatalogListing) => {
    setBusy(true);
    setFeedback(null);
    try {
      await deleteCatalogListing(item, adminEmail, activeCollection);
      setFeedback({ type: "ok", text: `Deleted "${item.name}" from ${activeCollection}.` });
      setPendingDelete(null);
    } catch (err) {
      console.error(`[AdminCatalogTab] delete error (${activeCollection}):`, err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to delete listing."),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const count = await seedDefaultCatalog(adminEmail, activeCollection);
      setFeedback({
        type: "ok",
        text: `Imported ${count} default storefront items into "${activeCollection}".`,
      });
    } catch (err) {
      console.error(`[AdminCatalogTab] seed error (${activeCollection}):`, err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to seed default catalog."),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0D0D0D]">
            Birds, Eggs &amp; Stud Listings
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Manage both Firestore <code className="font-mono">collections</code> (synced live to
            storefront) and <code className="font-mono">listings</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 bg-neutral-200/70 rounded-lg">
            {(["collections", "listings"] as const).map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => {
                  setActiveCollection(col);
                  setPendingDelete(null);
                  setFeedback(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeCollection === col
                    ? "bg-white text-[#0D0D0D] shadow-sm"
                    : "text-neutral-600 hover:text-[#0D0D0D]"
                }`}
              >
                {col} ({col === "collections" ? collectionsItems.length : listingsItems.length})
              </button>
            ))}
          </div>

          {listings.length === 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeedDefaults}
              className="px-4 py-2.5 border border-neutral-300 bg-white text-sm font-medium rounded-lg hover:bg-neutral-50 disabled:opacity-50"
            >
              Seed Default Catalog
            </button>
          )}
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add to {activeCollection}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {pendingDelete && (
        <div
          role="alertdialog"
          className="p-4 rounded-xl bg-white border border-red-300 flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <p className="text-sm text-[#0D0D0D]">
            Permanently delete <strong>{pendingDelete.name}</strong> from{" "}
            <code className="font-mono text-xs">{activeCollection}</code>?
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setPendingDelete(null)}
              className="px-3.5 py-1.5 border border-neutral-300 rounded-lg text-xs font-medium hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => confirmDelete(pendingDelete)}
              className="px-3.5 py-1.5 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Confirm Delete
            </button>
          </div>
        </div>
      )}

      {listings.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center text-sm text-neutral-500">
          Firestore collection <code className="font-mono text-xs">{activeCollection}</code> is
          empty right now. Click <strong>Seed Default Catalog</strong> to import the default
          storefront listings or add a new item manually.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-neutral-100 overflow-hidden relative">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                    No image
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs text-neutral-500 mb-1 flex items-center gap-1.5">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.bloodline}</span>
                  {item.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8C6D14] font-medium">Featured</span>
                    </>
                  )}
                </div>

                <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">{item.name}</h3>
                <p className="text-sm font-semibold text-[#0D0D0D] tabular-nums mt-1">
                  {formatPKR(item.pricePKR)}
                </p>
                <p className="text-xs text-neutral-500 tabular-nums mt-0.5">
                  Stock: {item.stockQty} · {item.inStock ? "In Stock" : "Sold Out"}
                </p>

                <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggleStock(item)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                      item.inStock
                        ? "border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                        : "border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100"
                    }`}
                  >
                    {item.inStock ? "Mark Sold Out" : "Mark In Stock"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="p-2 rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="p-2 rounded-md border border-neutral-200 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Listing Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !busy && setIsFormOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-neutral-500 hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-semibold text-[#0D0D0D] mb-5">
              {editingId ? "Edit Listing" : "Add New Listing"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Listing Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. White Peacock Breeder Male"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as CatalogCategory })
                    }
                    className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white"
                  >
                    {CATALOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Bloodline
                  </label>
                  <select
                    value={form.bloodline}
                    onChange={(e) =>
                      setForm({ ...form, bloodline: e.target.value as BloodlineType })
                    }
                    className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white"
                  >
                    {BLOODLINE_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.pricePKR}
                    onChange={(e) => setForm({ ...form, pricePKR: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stockQty}
                    onChange={(e) => setForm({ ...form, stockQty: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Age Stage
                  </label>
                  <input
                    type="text"
                    value={form.ageStage}
                    onChange={(e) => setForm({ ...form, ageStage: e.target.value })}
                    placeholder="18–36 Mo"
                    className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Display Price Label (optional)
                </label>
                <input
                  type="text"
                  value={form.priceRangeLabel}
                  onChange={(e) => setForm({ ...form, priceRangeLabel: e.target.value })}
                  placeholder="e.g. PKR 55,000 – 110,000"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://... or upload below"
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm"
                  />
                  <label className="px-3.5 py-2 border border-neutral-300 rounded-lg text-xs font-medium hover:bg-neutral-50 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                  </label>
                </div>
                {form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="Listing preview"
                    className="mt-2 h-24 rounded-lg border border-neutral-200 object-cover"
                  />
                )}
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured Listing
                </label>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingId ? "Save Changes" : "Create Listing"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
