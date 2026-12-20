"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import {
  LUGS_LABELS,
  CONSTRUCTION_LABELS,
  PROFILE_LABELS,
  STATUS_LABELS,
  UNKNOWN_LABEL,
} from "@/lib/rims/labels";
import { getPublicUrl } from "@/lib/storage";
import { previewRobloxThumbnail, type RimFormState } from "@/lib/rims/actions";
import { quickAddBrand, quickAddColor, quickAddFinish, quickAddCategory } from "@/lib/admin/actions";
import QuickAdd from "./QuickAdd";
import FormSection from "@/components/form/FormSection";
import FormField from "@/components/form/FormField";
import ChoiceChips from "@/components/form/ChoiceChips";
import ChipCheckboxes from "@/components/form/ChipCheckboxes";

interface Category {
  id: string;
  name: string;
}

interface RimFormProps {
  initialData?: {
    id: string;
    name: string;
    asset_id: string;
    creator_name: string | null;
    slug: string;
    color_id: string | null;
    finish_id: string | null;
    brand_id: string | null;
    lugs_pattern: string | null;
    construction: string | null;
    profile: string | null;
    status: "draft" | "published";
    category_ids: string[];
    image_key: string | null;
    thumb_key: string | null;
  };
  brands: Array<{ id: string; name: string }>;
  colors: Array<{ id: string; name: string }>;
  finishes: Array<{ id: string; name: string }>;
  categories: Category[];
  action: (prevState: RimFormState, formData: FormData) => Promise<RimFormState>;
}

const LUGS_OPTIONS = [
  { value: "", label: UNKNOWN_LABEL },
  ...Object.entries(LUGS_LABELS).map(([value, label]) => ({ value, label })),
];

const CONSTRUCTION_OPTIONS = [
  { value: "", label: UNKNOWN_LABEL },
  ...Object.entries(CONSTRUCTION_LABELS).map(([value, label]) => ({ value, label })),
];

const PROFILE_OPTIONS = [
  { value: "", label: UNKNOWN_LABEL },
  ...Object.entries(PROFILE_LABELS).map(([value, label]) => ({ value, label })),
];

const FINISH_GUIDE = [
  ["Chrome", "mirror-like plating"],
  ["Polished", "bright bare metal"],
  ["Machined", "visible lathe lines, usually over paint"],
  ["Brushed", "fine straight lines"],
  ["Satin", "between matte and glossy"],
  ["Matte", "no shine"],
  ["Glossy", "shiny paint"],
  ["Metallic", "paint with metal flake"],
  ["Anodized", "colored metal coating"],
];

export default function RimForm({
  initialData,
  brands,
  colors,
  finishes,
  categories,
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

  const [categoryIds, setCategoryIds] = useState<string[]>(
    initialData?.category_ids ?? []
  );

  // Master data lists are state so quick add can extend them without leaving the page
  const [brandOptions, setBrandOptions] = useState(brands);
  const [colorOptions, setColorOptions] = useState(colors);
  const [finishOptions, setFinishOptions] = useState(finishes);
  const [categoryOptions, setCategoryOptions] = useState<Category[]>(categories);

  // Image preview for existing images
  const [previewImage, setPreviewImage] = useState<string | null>(
    initialData?.image_key ? getPublicUrl(initialData.image_key) : null
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileChosen, setFileChosen] = useState(false);

  // Roblox fetch: only the flag is submitted, never the preview URL (the server refetches on save)
  const [robloxPreviewUrl, setRobloxPreviewUrl] = useState<string | null>(null);
  const [robloxCreatorName, setRobloxCreatorName] = useState<string | null>(null);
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
        setRobloxCreatorName(result.creatorName);
        setRobloxError(null);
      } else {
        setRobloxPreviewUrl(null);
        setRobloxCreatorName(null);
        setRobloxError(result.error ?? "Could not fetch the thumbnail.");
      }
    });
  };

  const sortedCategories = [...categoryOptions].sort((a, b) => a.name.localeCompare(b.name));
  const hasImage = Boolean(
    initialData?.image_key || previewImage || robloxPreviewUrl || fileChosen
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
      {initialData?.id && <input type="hidden" name="slug" value={initialData.slug} />}

      <FormSection title="Roblox import">
        <div
          className={
            robloxPreviewUrl
              ? "grid gap-4 md:grid-cols-[minmax(0,1fr)_160px] md:items-start"
              : "grid gap-4"
          }
        >
          <FormField
            id="asset_id"
            label="Roblox Asset ID"
            required
            description="The number from the rim's Roblox asset page. We fetch the preview image from it."
            error={robloxError}
          >
            {({ id, describedBy, invalid }) => (
              <>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    id={id}
                    name="asset_id"
                    required
                    value={assetId}
                    readOnly={isFetching}
                    onChange={(e) => {
                      setAssetId(e.target.value);
                      // The preview belongs to the previous Asset ID, so it is stale now
                       setRobloxPreviewUrl(null);
                      setRobloxCreatorName(null);
                      setRobloxError(null);
                    }}
                    className="admin-input admin-input-lg w-full min-w-0 flex-1"
                    placeholder="e.g. 123456789"
                    aria-describedby={describedBy}
                    aria-invalid={invalid || undefined}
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
                {isFetching && (
                  <p className="mt-2 text-xs text-muted">Fetching thumbnail and creator...</p>
                )}
                {initialData?.creator_name && initialData.asset_id === assetId.trim() && (
                  <p className="mt-2 text-sm text-muted">Saved creator: {initialData.creator_name}</p>
                )}
                <input
                  type="hidden"
                  name="use_roblox_image"
                  value={useRobloxImage ? "1" : ""}
                />
              </>
            )}
          </FormField>

          {robloxPreviewUrl && (
            <div className="min-w-0">
              <p className="text-sm text-muted">Roblox thumbnail ready.</p>
              {robloxCreatorName && <p className="text-sm text-muted">Created by {robloxCreatorName}</p>}
              <div className="mt-1 h-40 w-40 overflow-hidden rounded-xl border border-border bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={robloxPreviewUrl}
                  alt="Roblox thumbnail preview"
                  width={700}
                  height={700}
                  referrerPolicy="no-referrer"
                  className="h-40 w-40 object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </FormSection>

      <FormSection title="Basics">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="name"
            label="Wheel Name"
            required
            description="The name people will search for, for example Longchamp XR-4. It also becomes the page link."
          >
            {({ id, describedBy, invalid }) => (
              <input
                type="text"
                id={id}
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="admin-input admin-input-lg w-full"
                placeholder="e.g. BBS RS"
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
              />
            )}
          </FormField>

          <FormField
            id="brand_id"
            label="Brand"
            description="The brand stamped on the wheel. Leave empty if unknown. Add a new one below if it is missing."
          >
            {({ id, describedBy, invalid }) => (
              <>
                <select
                  id={id}
                  name="brand_id"
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="admin-input admin-input-lg w-full"
                  aria-describedby={describedBy}
                  aria-invalid={invalid || undefined}
                >
                  <option value="">Unknown</option>
                  {brandOptions.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <div className="mt-2">
                  <QuickAdd
                    label="Brand"
                    add={quickAddBrand}
                    onAdded={(item) => {
                      setBrandOptions((prev) => [...prev, item]);
                      setBrandId(item.id);
                    }}
                  />
                </div>
              </>
            )}
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Specs">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="color_id"
            label="Color"
            description="The main color of the wheel face. For rims with several colors, choose Other."
          >
            {({ id, describedBy, invalid }) => (
              <>
                <select
                  id={id}
                  name="color_id"
                  value={colorId}
                  onChange={(e) => setColorId(e.target.value)}
                  className="admin-input admin-input-lg w-full"
                  aria-describedby={describedBy}
                  aria-invalid={invalid || undefined}
                >
                  <option value="">Unknown</option>
                  {colorOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="mt-2">
                  <QuickAdd
                    label="Color"
                    add={quickAddColor}
                    onAdded={(item) => {
                      setColorOptions((prev) => [...prev, item]);
                      setColorId(item.id);
                    }}
                  />
                </div>
              </>
            )}
          </FormField>

          <FormField
            id="finish_id"
            label="Finish"
            description={
              <>
                <span>How the surface looks, not its color.</span>
                <details className="mt-2">
                  <summary className="admin-link inline-flex min-h-10 cursor-pointer items-center text-sm font-medium">
                    Finish guide
                  </summary>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
                    {FINISH_GUIDE.map(([term, explanation]) => (
                      <li key={term}>
                        <span className="font-medium text-text">{term}</span> ({explanation})
                      </li>
                    ))}
                  </ul>
                </details>
              </>
            }
          >
            {({ id, describedBy, invalid }) => (
              <>
                <select
                  id={id}
                  name="finish_id"
                  value={finishId}
                  onChange={(e) => setFinishId(e.target.value)}
                  className="admin-input admin-input-lg w-full"
                  aria-describedby={describedBy}
                  aria-invalid={invalid || undefined}
                >
                  <option value="">Unknown</option>
                  {finishOptions.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <div className="mt-2">
                  <QuickAdd
                    label="Finish"
                    add={quickAddFinish}
                    onAdded={(item) => {
                      setFinishOptions((prev) => [...prev, item]);
                      setFinishId(item.id);
                    }}
                  />
                </div>
              </>
            )}
          </FormField>

          <FormField
            id="lugs_pattern"
            label="Lugs Pattern"
            group
            description="How the wheel bolts on: 4, 5, or 6 lugs (bolts), Centerlocks (one large center nut), or Any (fits any pattern)."
          >
            {({ describedBy }) => (
              <ChoiceChips
                name="lugs_pattern"
                value={lugsPattern}
                options={LUGS_OPTIONS}
                onChange={setLugsPattern}
                describedBy={describedBy}
              />
            )}
          </FormField>

          <FormField
            id="construction"
            label="Rim Construction"
            group
            description="How the wheel is built: Monoblock (one piece), 2-piece (face and barrel), or 3-piece (face, barrel, and outer lip)."
          >
            {({ describedBy }) => (
              <ChoiceChips
                name="construction"
                value={construction}
                options={CONSTRUCTION_OPTIONS}
                onChange={setConstruction}
                describedBy={describedBy}
              />
            )}
          </FormField>

          <FormField
            id="profile"
            label="Rim Profile"
            group
            description="How far the face dips inward: Flat (no dish), Dish (visible dip), or Deep Dish (deep dip with the outer lip sticking out)."
          >
            {({ describedBy }) => (
              <ChoiceChips
                name="profile"
                value={profile}
                options={PROFILE_OPTIONS}
                onChange={setProfile}
                describedBy={describedBy}
              />
            )}
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Categories">
        <FormField
          id="categories"
          label="Categories"
          group
          description="Pick 1 to 3 categories this rim is best known for, not everything it could be used for."
        >
          {({ describedBy, invalid }) => (
            <>
              <ChipCheckboxes
                describedBy={describedBy}
                invalid={invalid}
                items={sortedCategories.map((category) => ({
                  name: "category_ids",
                  value: category.id,
                  label: category.name,
                  checked: categoryIds.includes(category.id),
                  onChange: (checked: boolean) => {
                    if (checked) {
                      setCategoryIds((prev) => [...prev, category.id]);
                    } else {
                      setCategoryIds((prev) => prev.filter((id) => id !== category.id));
                    }
                  },
                }))}
              />
              <div className="mt-3">
                <QuickAdd
                  label="Category"
                  add={quickAddCategory}
                  onAdded={(item) => {
                    setCategoryOptions((prev) => [...prev, item]);
                    setCategoryIds((prev) => [...prev, item.id]);
                  }}
                />
              </div>
            </>
          )}
        </FormField>
      </FormSection>

      <FormSection title="Image">
        <FormField
          id="image"
          label="Image (fallback)"
          description="Fetching from Roblox is the normal way. Upload a file only if the fetch is blocked or fails."
          error={fileError}
        >
          {({ id, describedBy, invalid }) => (
            <>
              <details className="rounded-xl border border-border bg-bg p-4">
                <summary className="flex min-h-10 cursor-pointer items-center text-sm font-medium text-text">
                  Upload manually instead (fallback)
                </summary>
                <input
                  type="file"
                  id={id}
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
                  className="admin-input admin-input-lg mt-3 w-full max-w-full file:mr-3 file:rounded-md file:border file:border-border file:bg-bg file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-text hover:file:bg-band"
                  aria-describedby={describedBy}
                  aria-invalid={invalid || undefined}
                />
                {previewImage && (
                  <div className="mt-2">
                    <p className="text-xs text-muted">Preview:</p>
                    <div className="mt-1 h-24 w-auto overflow-hidden rounded-md border border-border bg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewImage}
                        alt="Preview"
                        width={96}
                        height={96}
                        className="h-full w-auto object-cover"
                      />
                    </div>
                  </div>
                )}
                <p className="mt-2 text-xs text-muted">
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
                      width={96}
                      height={96}
                      className="h-full w-auto object-cover"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </FormField>
      </FormSection>

      <FormSection title="Publishing">
        <FormField
          id="status"
          label="Status"
          required
          description="Draft rims are hidden from visitors. Publish when the rim is complete. A published rim needs an image."
        >
          {({ id, describedBy, invalid }) => (
            <select
              id={id}
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published")}
              className="admin-input admin-input-lg w-full"
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        {status === "published" && !hasImage && (
          <p role="alert" className="admin-message admin-message-error mt-3">
            [WARNING] Image required to publish. Please upload an image first.
          </p>
        )}
        {status === "published" && hasImage && (
          <p role="status" className="admin-message admin-message-success mt-3">
            [OK] Image ready to publish.
          </p>
        )}

        {formState.error && (
          <p role="alert" className="admin-message admin-message-error mt-3">
            {formState.error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Link href="/admin/rims" className="admin-btn admin-btn-secondary">
            Cancel
          </Link>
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
      </FormSection>
    </form>
  );
}
