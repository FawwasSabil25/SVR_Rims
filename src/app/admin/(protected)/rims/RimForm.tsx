"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { LUGS_LABELS, CONSTRUCTION_LABELS, PROFILE_LABELS, STATUS_LABELS } from "@/lib/rims/labels";
import { getPublicUrl } from "@/lib/storage";
import { previewRobloxThumbnail, type RimFormState } from "@/lib/rims/actions";
import { quickAddBrand, quickAddColor, quickAddFinish, quickAddTag } from "@/lib/admin/actions";
import QuickAdd from "./QuickAdd";

interface Tag {
  id: string;
  kind: "build" | "style";
  name: string;
}

interface RimFormProps {
  initialData?: {
    id: string;
    name: string;
    asset_id: string;
    slug: string;
    color_id: string | null;
    finish_id: string | null;
    brand_id: string | null;
    lugs_pattern: string | null;
    construction: string | null;
    profile: string | null;
    status: "draft" | "published";
    build_tags: string[];
    style_tags: string[];
    image_key: string | null;
    thumb_key: string | null;
  };
  brands: Array<{ id: string; name: string }>;
  colors: Array<{ id: string; name: string }>;
  finishes: Array<{ id: string; name: string }>;
  tags: Tag[];
  action: (prevState: RimFormState, formData: FormData) => Promise<RimFormState>;
}

export default function RimForm({
  initialData,
  brands,
  colors,
  finishes,
  tags,
  action,
}: RimFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [assetId, setAssetId] = useState(initialData?.asset_id ?? "");
  const [colorId, setColorId] = useState(initialData?.color_id ?? "");
  const [finishId, setFinishId] = useState(initialData?.finish_id ?? "");
  const [brandId, setBrandId] = useState(initialData?.brand_id ?? "");
  const [lugsPattern, setLugsPattern] = useState(initialData?.lugs_pattern ?? "");
  const [construction, setConstruction] = useState(initialData?.construction ?? "");
  const [profile, setProfile] = useState(initialData?.profile ?? "");
  const [status, setStatus] = useState(initialData?.status ?? "draft");

  const [buildTagIds, setBuildTagIds] = useState<string[]>(
    initialData?.build_tags ?? []
  );
  const [styleTagIds, setStyleTagIds] = useState<string[]>(
    initialData?.style_tags ?? []
  );

  // Master data lists are state so quick add can extend them without leaving the page
  const [brandOptions, setBrandOptions] = useState(brands);
  const [colorOptions, setColorOptions] = useState(colors);
  const [finishOptions, setFinishOptions] = useState(finishes);
  const [tagOptions, setTagOptions] = useState<Tag[]>(tags);

  // Image preview for existing images
  const [previewImage, setPreviewImage] = useState<string | null>(
    initialData?.image_key ? getPublicUrl(initialData.image_key) : null
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileChosen, setFileChosen] = useState(false);

  // Roblox fetch: only the flag is submitted, never the preview URL (the server refetches on save)
  const [robloxPreviewUrl, setRobloxPreviewUrl] = useState<string | null>(null);
  const [robloxError, setRobloxError] = useState<string | null>(null);
  const [isFetching, startFetch] = useTransition();
  const useRobloxImage = robloxPreviewUrl !== null;

  // Import failures come back as state so the typed values stay on screen
  const [formState, formAction] = useActionState(action, { error: null });
  const [isSubmitting, startSubmit] = useTransition();

  // Submit by hand: React 19 resets the form after a form action, which would wipe the
  // typed values and the chosen file. preventDefault keeps the DOM exactly as the owner left it.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startSubmit(() => formAction(formData));
  };

  const handleFetchThumbnail = () => {
    startFetch(async () => {
      const result = await previewRobloxThumbnail(assetId.trim());
      if (result.previewUrl) {
        setRobloxPreviewUrl(result.previewUrl);
        setRobloxError(null);
      } else {
        setRobloxPreviewUrl(null);
        setRobloxError(result.error ?? "Could not fetch the thumbnail.");
      }
    });
  };

  const buildTags = tagOptions.filter((t: Tag) => t.kind === "build");
  const styleTags = tagOptions.filter((t: Tag) => t.kind === "style");

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}

      <section>
        <h3 className="mb-4 text-base font-semibold text-text">Basics</h3>
        <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="block text-sm font-medium text-text">
          Wheel Name *
        </label>
        <input
          type="text"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="admin-input mt-1 w-full"
          placeholder="e.g. BBS RS"
        />
        <p className="mt-1 text-xs text-muted">
          Used to generate slug and display name.
        </p>
      </div>

      {initialData?.id && <input type="hidden" name="slug" value={initialData.slug} />}

      <div>
        <label className="block text-sm font-medium text-text">
          Roblox Asset ID *
          <span className="font-normal text-muted"> (digits only)</span>
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            name="asset_id"
            required
            value={assetId}
            onChange={(e) => {
              setAssetId(e.target.value);
              // The preview belongs to the previous Asset ID, so it is stale now
              setRobloxPreviewUrl(null);
              setRobloxError(null);
            }}
            className="admin-input min-w-0 flex-1"
            placeholder="e.g. 123456789"
          />
          <button
            type="button"
            onClick={handleFetchThumbnail}
            disabled={isFetching}
            className="admin-btn admin-btn-secondary shrink-0 whitespace-nowrap"
          >
            {isFetching
              ? "Fetching..."
              : initialData?.image_key
                ? "Refetch from Roblox"
                : "Fetch from Roblox"}
          </button>
        </div>
        {isFetching && <p className="mt-1 text-xs text-muted">Fetching thumbnail...</p>}
        {robloxError && (
          <p role="alert" className="admin-message admin-message-error mt-2">
            {robloxError}
          </p>
        )}
        {robloxPreviewUrl && (
          <div className="mt-2">
            <p className="text-xs text-muted">Roblox thumbnail ready.</p>
            <div className="mt-1 h-40 w-40 overflow-hidden rounded-md border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={robloxPreviewUrl}
                alt="Roblox thumbnail preview"
                referrerPolicy="no-referrer"
                className="h-40 w-40 object-cover"
              />
            </div>
          </div>
        )}
        <input type="hidden" name="use_roblox_image" value={useRobloxImage ? "1" : ""} />
      </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-base font-semibold text-text">Specs</h3>
        <div className="grid gap-4 md:grid-cols-2">
      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-text">
            Color
          </label>
          <QuickAdd
            label="Color"
            add={quickAddColor}
            onAdded={(item) => {
              setColorOptions((prev) => [...prev, item]);
              setColorId(item.id);
            }}
          />
        </div>
        <select
          name="color_id"
          value={colorId}
          onChange={(e) => setColorId(e.target.value)}
          className="admin-input mt-1 w-full"
        >
          <option value="">Unknown</option>
          {colorOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-text">
            Surface Finish
          </label>
          <QuickAdd
            label="Finish"
            add={quickAddFinish}
            onAdded={(item) => {
              setFinishOptions((prev) => [...prev, item]);
              setFinishId(item.id);
            }}
          />
        </div>
        <select
          name="finish_id"
          value={finishId}
          onChange={(e) => setFinishId(e.target.value)}
          className="admin-input mt-1 w-full"
        >
          <option value="">Unknown</option>
          {finishOptions.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-text">
            Brand
          </label>
          <QuickAdd
            label="Brand"
            add={quickAddBrand}
            onAdded={(item) => {
              setBrandOptions((prev) => [...prev, item]);
              setBrandId(item.id);
            }}
          />
        </div>
        <select
          name="brand_id"
          value={brandId}
          onChange={(e) => setBrandId(e.target.value)}
          className="admin-input mt-1 w-full"
        >
          <option value="">Unknown</option>
          {brandOptions.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

        <div>
          <label className="block text-sm font-medium text-text">
            Lugs Pattern
          </label>
          <select
            name="lugs_pattern"
            value={lugsPattern}
            onChange={(e) => setLugsPattern(e.target.value)}
            className="admin-input mt-1 w-full"
          >
            <option value="">Unknown</option>
            {Object.entries(LUGS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-text">
            Rim Construction
          </label>
          <select
            name="construction"
            value={construction}
            onChange={(e) => setConstruction(e.target.value)}
            className="admin-input mt-1 w-full"
          >
            <option value="">Unknown</option>
            {Object.entries(CONSTRUCTION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-text">
            Rim Profile
          </label>
          <select
            name="profile"
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
            className="admin-input mt-1 w-full"
          >
            <option value="">Unknown</option>
            {Object.entries(PROFILE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-base font-semibold text-text">Tags</h3>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Build Tags</p>
              <QuickAdd
                label="Build tag"
                add={(tagName) => quickAddTag(tagName, "build")}
                onAdded={(item) => {
                  setTagOptions((prev) => [...prev, { ...item, kind: "build" }]);
                  setBuildTagIds((prev) => [...prev, item.id]);
                }}
              />
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {buildTags.map((tag) => (
                <label
                  key={tag.id}
                  className="admin-choice"
                >
                  <input
                    type="checkbox"
                    name="build_tags"
                    value={tag.id}
                    checked={buildTagIds.includes(tag.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setBuildTagIds((prev) => [...prev, tag.id]);
                      } else {
                        setBuildTagIds((prev) =>
                          prev.filter((id) => id !== tag.id)
                        );
                      }
                    }}
                  />
                  <span>{tag.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Style Tags</p>
              <QuickAdd
                label="Style tag"
                add={(tagName) => quickAddTag(tagName, "style")}
                onAdded={(item) => {
                  setTagOptions((prev) => [...prev, { ...item, kind: "style" }]);
                  setStyleTagIds((prev) => [...prev, item.id]);
                }}
              />
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {styleTags.map((tag) => (
                <label
                  key={tag.id}
                  className="admin-choice"
                >
                  <input
                    type="checkbox"
                    name="style_tags"
                    value={tag.id}
                    checked={styleTagIds.includes(tag.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setStyleTagIds((prev) => [...prev, tag.id]);
                      } else {
                        setStyleTagIds((prev) =>
                          prev.filter((id) => id !== tag.id)
                        );
                      }
                    }}
                  />
                  <span>{tag.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-base font-semibold text-text">Image</h3>
        <details className="rounded-md border border-border bg-surface p-3">
          <summary className="flex min-h-10 cursor-pointer items-center text-sm font-medium text-text">
            Upload manually instead (fallback)
          </summary>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setFileChosen(!!file);
              if (file) {
                const maxSize = 2 * 1024 * 1024; // 2 MB
                if (file.size > maxSize) {
                  setFileError("Image size exceeds 2 MB. Please choose a smaller file.");
                } else {
                  setFileError(null);
                  const url = URL.createObjectURL(file);
                  setPreviewImage(url);
                }
              }
            }}
            className="admin-input mt-2 w-full file:mr-3 file:rounded-md file:border file:border-border file:bg-bg file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-text hover:file:bg-band"
          />
          {fileError && (
            <p className="admin-message admin-message-error mt-2">{fileError}</p>
          )}
          {previewImage && (
            <div className="mt-2">
              <p className="text-xs text-muted">Preview:</p>
              <div className="mt-1 h-24 w-auto overflow-hidden rounded-md border border-border bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewImage}
                  alt="Preview"
                  className="h-full w-auto object-cover"
                />
              </div>
            </div>
          )}
          <p className="mt-1 text-xs text-muted">
            JPEG, PNG, or WebP. Max 2 MB. Original will not be stored.
          </p>
          {fileChosen && useRobloxImage && (
            <p className="mt-1 text-xs text-muted">
              The uploaded file will be used instead of the Roblox thumbnail.
            </p>
          )}
        </details>
        {initialData?.image_key && !previewImage && (
          <div className="mt-2">
            <p className="text-xs text-muted">Current image:</p>
            <div className="mt-1 h-24 w-auto overflow-hidden rounded-md border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getPublicUrl(initialData.image_key)}
                alt="Current preview"
                className="h-full w-auto object-cover"
              />
            </div>
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-4 text-base font-semibold text-text">Publishing</h3>
        <label className="block text-sm font-medium text-text">
          Status *
        </label>
        <select
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "draft" | "published")}
          className="admin-input mt-1 w-full"
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {status === "published" && !initialData?.image_key && !previewImage && !robloxPreviewUrl && (
          <p className="admin-message admin-message-error mt-2">
            [WARNING] Image required to publish. Please upload an image first.
          </p>
        )}
        {status === "published" &&
          (initialData?.image_key || previewImage || robloxPreviewUrl) && (
            <p className="admin-message admin-message-success mt-2">
              [OK] Image ready to publish.
            </p>
          )}
      </section>

      {formState.error && (
        <p role="alert" className="admin-message admin-message-error">
          {formState.error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="admin-btn admin-btn-primary"
        >
          {isSubmitting
            ? "Saving..."
            : initialData
              ? "Update Rim"
              : "Create Rim"}
        </button>
      </div>
    </form>
  );
}
