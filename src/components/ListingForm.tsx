"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { CATEGORIES, ITEM_KINDS, PROPERTY_TYPES } from "@/lib/types";

type DraftItem = { name: string; kind: string; details: string };
type ExistingPhoto = { id: string };

const emptyItem = (): DraftItem => ({ name: "", kind: ITEM_KINDS[0], details: "" });

export type ListingFormValues = {
  title: string;
  city: string;
  zip: string;
  propertyType: string;
  propertySize: string;
  categories: string[];
  deadline: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  items: DraftItem[];
};

export function ListingForm({
  listingId,
  initial,
  existingPhotos = [],
  showContact = true,
}: {
  listingId?: string;
  initial?: ListingFormValues;
  existingPhotos?: ExistingPhoto[];
  showContact?: boolean;
}) {
  const router = useRouter();
  const editing = Boolean(listingId);
  const [previews, setPreviews] = useState<string[]>([]);
  const [items, setItems] = useState<DraftItem[]>(initial?.items.length ? initial.items : [emptyItem()]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const categoryOptions = useMemo(() => [...CATEGORIES], []);
  const keptPhotos = existingPhotos.filter((photo) => !removedPhotoIds.includes(photo.id));

  function onFiles(files: FileList | null) {
    previews.forEach((url) => URL.revokeObjectURL(url));
    if (!files) {
      setPreviews([]);
      return;
    }
    const room = Math.max(0, 6 - keptPhotos.length);
    setPreviews(Array.from(files).slice(0, room).map((file) => URL.createObjectURL(file)));
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set(
      "items",
      JSON.stringify(items.filter((item) => item.name.trim() || item.details.trim())),
    );
    for (const photoId of removedPhotoIds) data.append("removePhotoIds", photoId);
    const response = await fetch(editing ? `/api/listings/${listingId}` : "/api/listings", {
      method: editing ? "PATCH" : "POST",
      body: data,
    });
    const payload = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
    setBusy(false);
    if (!response.ok || !payload.id) {
      setError(payload.error ?? "Could not save the listing.");
      return;
    }
    router.push(`/listings/${payload.id}`);
    router.refresh();
  }

  return (
    <form className="card grid gap-4 p-5 sm:p-6" onSubmit={onSubmit}>
      <aside className="rounded-2xl bg-[var(--paper-2)] p-4">
        <p className="eyebrow">Don&apos;t toss this</p>
        <h2 className="mt-1 mb-2 text-2xl">Photo checklist before anything leaves</h2>
        <p className="mt-0 text-sm text-[var(--muted)]">
          Snap photos before throwing anything away. The pieces families overlook are often the ones buyers ask about.
        </p>
        <ul className="mb-0 grid gap-1 pl-5 text-sm">
          <li>Garages and basement shelves</li>
          <li>Jewelry and small boxes</li>
          <li>Tools and workshop walls</li>
          <li>Vintage clothing</li>
          <li>Mid-century furniture</li>
          <li>Collectibles, signs, and china</li>
        </ul>
      </aside>
      <label className="field">
        <span>Listing title</span>
        <input name="title" required minLength={8} maxLength={120} defaultValue={initial?.title} placeholder="Fenton ranch downsizing — furniture and collectibles" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Michigan city</span>
          <input name="city" required maxLength={60} defaultValue={initial?.city} placeholder="Holly" />
        </label>
        <label className="field">
          <span>ZIP</span>
          <input name="zip" required inputMode="numeric" pattern="4[89][0-9]{3}" defaultValue={initial?.zip} placeholder="48442" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Property type</span>
          <select name="propertyType" required defaultValue={initial?.propertyType ?? ""}>
            <option value="" disabled>
              Choose a type
            </option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Property size</span>
          <input name="propertySize" required maxLength={80} defaultValue={initial?.propertySize} placeholder="3 bed / 2 bath · about 1,650 sq ft" />
        </label>
      </div>
      <fieldset className="field">
        <legend>Categories of items</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {categoryOptions.map((category) => (
            <label key={category} className="choice">
              <input
                type="checkbox"
                name="categories"
                value={category}
                defaultChecked={initial?.categories.includes(category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Specific items of interest</legend>
        <p className="m-0 text-sm text-[var(--muted)]">
          Name the pieces buyers should notice: designer furniture, rare antiques, collections, or anything else worth a closer look.
        </p>
        <div className="grid gap-3">
          {items.map((item, index) => (
            <div key={index} className="item-row">
              <label className="field">
                <span>Item {index + 1}</span>
                <input
                  value={item.name}
                  maxLength={80}
                  placeholder="Eames lounge chair, 1920s oak table, signed baseball…"
                  onChange={(event) => updateItem(index, { name: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Type</span>
                <select value={item.kind} onChange={(event) => updateItem(index, { kind: event.target.value })}>
                  {ITEM_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {kind}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Details</span>
                <input
                  value={item.details}
                  maxLength={240}
                  placeholder="Maker, condition, room, or why it matters"
                  onChange={(event) => updateItem(index, { details: event.target.value })}
                />
              </label>
              {items.length > 1 ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Remove item
                </button>
              ) : null}
            </div>
          ))}
        </div>
        {items.length < 12 ? (
          <button type="button" className="btn btn-secondary" onClick={() => setItems((current) => [...current, emptyItem()])}>
            Add another item
          </button>
        ) : null}
      </fieldset>
      <label className="field">
        <span>Target deadline</span>
        <input name="deadline" type="date" defaultValue={initial?.deadline} />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" required minLength={20} maxLength={4000} defaultValue={initial?.description} placeholder="What needs to leave the house, and by when?" />
      </label>
      {showContact ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>Contact name</span>
              <input name="contactName" required maxLength={80} defaultValue={initial?.contactName} />
            </label>
            <label className="field">
              <span>Contact email</span>
              <input name="contactEmail" type="email" required maxLength={120} defaultValue={initial?.contactEmail} />
            </label>
          </div>
          <label className="field">
            <span>Contact phone (optional)</span>
            <input name="contactPhone" maxLength={20} defaultValue={initial?.contactPhone} />
          </label>
        </>
      ) : null}
      {keptPhotos.length > 0 ? (
        <div className="grid gap-2">
          <p className="m-0 text-sm font-bold">Current photos</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {keptPhotos.map((photo) => (
              <div key={photo.id} className="grid gap-2">
                {/* Listing photos are served from the app database. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photos/${photo.id}`} alt="" className="h-24 w-full rounded-xl object-cover" />
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setRemovedPhotoIds((current) => [...current, photo.id])}
                >
                  Remove photo
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <label className="field">
        <span>{editing ? `Add photos (optional, ${Math.max(0, 6 - keptPhotos.length)} remaining)` : "Photos (optional, up to 6)"}</span>
        <input
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={keptPhotos.length >= 6}
          onChange={(event) => onFiles(event.target.files)}
        />
      </label>
      {previews.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {previews.map((src) => (
            // Preview uses a local object URL from the selected file.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="Selected listing preview" className="h-24 w-full rounded-xl object-cover" />
          ))}
        </div>
      ) : null}
      {error ? <p className="m-0 text-sm font-semibold text-[var(--fee)]">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Saving listing…" : editing ? "Save listing changes" : "Publish listing"}
      </button>
    </form>
  );
}
