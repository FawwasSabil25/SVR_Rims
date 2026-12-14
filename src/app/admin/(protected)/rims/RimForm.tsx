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
  const [slug, setSlug] = useState(initialData?.slug ?? "");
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

  // Edit only: the create form always generates the slug on the server
  const [generatedSlug, setGeneratedSlug] = useState("");
  if (initialData?.id && !slug && name && !generatedSlug) {
    const generated = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "rim";
    setGeneratedSlug(generated);
    setSlug(generated);
  }

  return (
    <form onSubmit={handleSubmit}>
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Wheel Name *
        </label>
        <input
          type="text"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
          placeholder="e.g. BBS RS"
        />
        <p className="mt-1 text-xs text-gray-500">
          Used to generate slug and display name.
        </p>
      </div>

      {initialData?.id && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Slug *
          </label>
          <input
            type="text"
            name="slug"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
            placeholder="e.g. bbs-rs"
          />
          <p className="mt-1 text-xs text-gray-500">
            URL-friendly identifier. Lowercase, hyphens only.
          </p>
        </div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Roblox Asset ID *
          <span className="font-normal text-gray-500"> (digits only)</span>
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
            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
            placeholder="e.g. 123456789"
          />
          <button
            type="button"
            onClick={handleFetchThumbnail}
            disabled={isFetching}
            className="whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFetching
              ? "Fetching..."
              : initialData?.image_key
                ? "Refetch from Roblox"
                : "Fetch from Roblox"}
          </button>
        </div>
        {isFetching && <p className="mt-1 text-xs text-gray-500">Fetching thumbnail...</p>}
        {robloxError && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {robloxError}
          </p>
        )}
        {robloxPreviewUrl && (
          <div className="mt-2">
            <p className="text-xs text-gray-700">Roblox thumbnail ready.</p>
            <div className="mt-1 h-40 w-40 overflow-hidden rounded-md border border-gray-200">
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

      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-gray-700">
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
        >
          <option value="">Unknown</option>
          {colorOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-gray-700">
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
        >
          <option value="">Unknown</option>
          {finishOptions.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-gray-700">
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
        >
          <option value="">Unknown</option>
          {brandOptions.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Lugs Pattern
          </label>
          <select
            name="lugs_pattern"
            value={lugsPattern}
            onChange={(e) => setLugsPattern(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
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
          <label className="block text-sm font-medium text-gray-700">
            Rim Construction
          </label>
          <select
            name="construction"
            value={construction}
            onChange={(e) => setConstruction(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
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
          <label className="block text-sm font-medium text-gray-700">
            Rim Profile
          </label>
          <select
            name="profile"
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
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

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Tags
        </label>

        <div className="mt-2 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-gray-700">Build Tags</p>
              <QuickAdd
                label="Build tag"
                add={(tagName) => quickAddTag(tagName, "build")}
                onAdded={(item) => {
                  setTagOptions((prev) => [...prev, { ...item, kind: "build" }]);
                  setBuildTagIds((prev) => [...prev, item.id]);
                }}
              />
            </div>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              {buildTags.map((tag) => (
                <label
                  key={tag.id}
                  className="flex items-center space-x-2 rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm"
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
              <p className="text-xs font-medium text-gray-700">Style Tags</p>
              <QuickAdd
                label="Style tag"
                add={(tagName) => quickAddTag(tagName, "style")}
                onAdded={(item) => {
                  setTagOptions((prev) => [...prev, { ...item, kind: "style" }]);
                  setStyleTagIds((prev) => [...prev, item.id]);
                }}
              />
            </div>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              {styleTags.map((tag) => (
                <label
                  key={tag.id}
                  className="flex items-center space-x-2 rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm"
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
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700">
          Image
        </label>
        <details className="mt-1 rounded-md border border-gray-200 bg-gray-50 p-3">
          <summary className="cursor-pointer text-sm font-medium text-gray-700">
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
            className="mt-2 block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
          {fileError && (
            <p className="mt-1 text-xs text-red-600">{fileError}</p>
          )}
          {previewImage && (
            <div className="mt-2">
              <p className="text-xs text-gray-700">Preview:</p>
              <div className="mt-1 h-24 w-auto overflow-hidden rounded-md border border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewImage}
                  alt="Preview"
                  className="h-full w-auto object-cover"
                />
              </div>
            </div>
          )}
          <p className="mt-1 text-xs text-gray-500">
            JPEG, PNG, or WebP. Max 2 MB. Original will not be stored.
          </p>
          {fileChosen && useRobloxImage && (
            <p className="mt-1 text-xs text-gray-600">
              The uploaded file will be used instead of the Roblox thumbnail.
            </p>
          )}
        </details>
        {initialData?.image_key && !previewImage && (
          <div className="mt-2">
            <p className="text-xs text-gray-700">Current image:</p>
            <div className="mt-1 h-24 w-auto overflow-hidden rounded-md border border-gray-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getPublicUrl(initialData.image_key)}
                alt="Current preview"
                className="h-full w-auto object-cover"
              />
            </div>
          </div>
        )}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700">
          Status *
        </label>
        <select
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "draft" | "published")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {status === "published" && !initialData?.image_key && !previewImage && !robloxPreviewUrl && (
          <p className="mt-1 text-xs text-red-600">
            [WARNING] Image required to publish. Please upload an image first.
          </p>
        )}
        {status === "published" &&
          (initialData?.image_key || previewImage || robloxPreviewUrl) && (
            <p className="mt-1 text-xs text-green-600">
              [OK] Image ready to publish.
            </p>
          )}
      </div>

      {formState.error && (
        <p role="alert" className="mb-6 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {formState.error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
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
