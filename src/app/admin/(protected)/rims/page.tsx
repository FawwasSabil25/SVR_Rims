import Link from "next/link";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import {
  getBrands,
  getCategories,
  getRimsList,
  type RimListSort,
  type RimListStatus,
} from "@/lib/rims/query";
import { setRimStatus, deleteRim } from "@/lib/rims/actions";
import { getPublicUrl } from "@/lib/storage";
import ConfirmDeleteButton from "./ConfirmDeleteButton";
import ActionForm from "../ActionForm";

const STATUS_OPTIONS = ["all", "published", "draft"] as const;
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name_asc", label: "Name A-Z" },
  { value: "name_desc", label: "Name Z-A" },
] as const;
const PAGE_SIZE = 20;

type RimRow = {
  id: string;
  name: string;
  status: string;
  color_name: string | null;
  finish_name: string | null;
  brand_name: string | null;
  created_at: string;
  image_key: string | null;
  thumb_key: string | null;
};

type BrandOption = { id: string; name: string };
type CategoryOption = { id: string; name: string };

type ListState = {
  status: RimListStatus;
  q: string;
  brand: string;
  category: string;
  sort: RimListSort;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildRimsUrl(state: ListState, page?: number) {
  const params = new URLSearchParams();
  if (state.status !== "all") params.set("status", state.status);
  if (state.q) params.set("q", state.q);
  if (state.brand) params.set("brand", state.brand);
  if (state.category) params.set("category", state.category);
  if (state.sort !== "newest") params.set("sort", state.sort);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/rims?${query}` : "/admin/rims";
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        status === "published"
          ? "border-success bg-success/10 text-success"
          : "border-border text-muted"
      }`}
    >
      {status === "published" ? "Published" : "Draft"}
    </span>
  );
}

function RimActions({ rim }: { rim: RimRow }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/admin/rims/${rim.id}/edit`}
        className="admin-btn admin-btn-secondary whitespace-nowrap"
      >
        Edit
      </Link>

      {rim.status === "draft" ? (
        <ActionForm action={setRimStatus} className="inline">
          <input type="hidden" name="id" value={rim.id} />
          <input type="hidden" name="status" value="published" />
          <button
            type="submit"
            className="admin-btn admin-btn-secondary whitespace-nowrap"
            disabled={!rim.image_key}
            title={rim.image_key ? "Publish rim" : "Image required to publish"}
          >
            Publish
          </button>
        </ActionForm>
      ) : (
        <ActionForm action={setRimStatus} className="inline">
          <input type="hidden" name="id" value={rim.id} />
          <input type="hidden" name="status" value="draft" />
          <button type="submit" className="admin-btn admin-btn-secondary whitespace-nowrap">
            Unpublish
          </button>
        </ActionForm>
      )}

      <ActionForm action={deleteRim} className="inline">
        <input type="hidden" name="id" value={rim.id} />
        <ConfirmDeleteButton message={`Delete "${rim.name}"? This cannot be undone.`} />
      </ActionForm>
    </div>
  );
}

export default async function RimsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await requireAdmin();

  const params = searchParams ? await searchParams : undefined;

  const statusParam = firstParam(params?.status);
  const status: RimListStatus = STATUS_OPTIONS.includes(statusParam as RimListStatus)
    ? (statusParam as RimListStatus)
    : "all";

  const q = (firstParam(params?.q) ?? "").trim().slice(0, 100);

  const sortParam = firstParam(params?.sort);
  const sort: RimListSort = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as RimListSort)
    : "newest";

  const parsedPage = Number.parseInt(firstParam(params?.page) ?? "1", 10);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [brandRows, categoryRows] = await Promise.all([
    getBrands(supabase) as Promise<BrandOption[]>,
    getCategories(supabase) as Promise<CategoryOption[]>,
  ]);

  const brandParam = firstParam(params?.brand);
  const categoryParam = firstParam(params?.category);
  const brandId = brandRows.some((brand) => brand.id === brandParam) ? brandParam! : null;
  const categoryId = categoryRows.some((category) => category.id === categoryParam)
    ? categoryParam!
    : null;

  const { rims, counts, total, page, pageCount } = await getRimsList(supabase, {
    status,
    q,
    brandId,
    categoryId,
    sort,
    page: requestedPage,
    pageSize: PAGE_SIZE,
  });

  const state: ListState = {
    status,
    q,
    brand: brandId ?? "",
    category: categoryId ?? "",
    sort,
  };

  const hasFilters = q !== "" || brandId !== null || categoryId !== null || sort !== "newest";
  const clearHref = buildRimsUrl({ status, q: "", brand: "", category: "", sort: "newest" });
  const tabs = [
    { value: "all", label: "All", count: counts.all },
    { value: "published", label: "Published", count: counts.published },
    { value: "draft", label: "Draft", count: counts.draft },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text">Rims</h2>
          <p className="mt-1 text-sm text-muted">Manage rims in your collection.</p>
        </div>
        <Link href="/admin/rims/new" className="admin-btn admin-btn-primary w-fit">
          + Add Rim
        </Link>
      </div>

      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = status === tab.value;
          return (
            <Link
              key={tab.value}
              href={buildRimsUrl({ ...state, status: tab.value }, 1)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                active
                  ? "border-accent bg-accent-surface font-semibold text-accent"
                  : "border-border bg-surface text-muted hover:border-border-hover hover:text-text"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  active
                    ? "bg-accent text-accent-text"
                    : "border border-border text-muted"
                }`}
              >
                {tab.count}
              </span>
            </Link>
          );
        })}
      </nav>

      <form
        key={`${q}|${brandId ?? ""}|${categoryId ?? ""}|${sort}|${status}`}
        action="/admin/rims"
        method="get"
        className="rounded-xl border border-border bg-surface p-3 sm:p-4"
      >
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0 sm:col-span-2 xl:col-span-1">
            <label htmlFor="rim-q" className="block text-xs font-medium text-muted">
              Search
            </label>
            <input
              id="rim-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Name, brand, or Asset ID"
              className="admin-input mt-1 w-full"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="rim-brand" className="block text-xs font-medium text-muted">
              Brand
            </label>
            <select
              id="rim-brand"
              name="brand"
              defaultValue={brandId ?? ""}
              className="admin-input mt-1 w-full"
            >
              <option value="">All brands</option>
              {brandRows.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="rim-category" className="block text-xs font-medium text-muted">
              Category
            </label>
            <select
              id="rim-category"
              name="category"
              defaultValue={categoryId ?? ""}
              className="admin-input mt-1 w-full"
            >
              <option value="">All categories</option>
              {categoryRows.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="rim-sort" className="block text-xs font-medium text-muted">
              Sort
            </label>
            <select
              id="rim-sort"
              name="sort"
              defaultValue={sort}
              className="admin-input mt-1 w-full"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="submit" className="admin-btn admin-btn-primary">
            Apply
          </button>
          {hasFilters && (
            <Link href={clearHref} className="admin-btn admin-btn-secondary">
              Clear
            </Link>
          )}
        </div>
      </form>

      {rims.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
          {hasFilters ? (
            <>
              No rims match these filters.{" "}
              <Link href={clearHref} className="admin-link font-medium">
                Clear filters
              </Link>
              .
            </>
          ) : (
            <>
              No rims found.{" "}
              <Link href="/admin/rims/new" className="admin-link font-medium">
                Add one
              </Link>
              .
            </>
          )}
        </div>
      ) : (
        <>
          <ul className="space-y-3 lg:hidden">
            {rims.map((rim: RimRow) => (
              <li key={rim.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start gap-3">
                  {rim.thumb_key ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getPublicUrl(rim.thumb_key)}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-md border border-border bg-surface object-cover"
                      width={56}
                      height={56}
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-[10px] text-muted">
                      No image
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="min-w-0 break-words text-sm font-medium text-text">
                        {rim.name}
                      </p>
                      <StatusBadge status={rim.status} />
                    </div>
                    <p className="mt-1 break-words text-xs text-muted">
                      {[rim.brand_name ?? "No brand", rim.color_name, rim.finish_name]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Created {new Date(rim.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="mt-3 border-t border-border pt-3">
                  <RimActions rim={rim} />
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto rounded-xl border border-border lg:block">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-surface">
                <tr>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Thumbnail
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Name
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Status
                  </th>
                  <th scope="col" className="hidden whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted xl:table-cell">
                    Color
                  </th>
                  <th scope="col" className="hidden whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted xl:table-cell">
                    Finish
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Brand
                  </th>
                  <th scope="col" className="hidden whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted xl:table-cell">
                    Created
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rims.map((rim: RimRow) => (
                  <tr key={rim.id} className="hover:bg-surface">
                    <td className="whitespace-nowrap px-4 py-3">
                      {rim.thumb_key ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={getPublicUrl(rim.thumb_key)}
                          alt={rim.name}
                          className="h-10 w-10 rounded-md border border-border bg-surface object-cover"
                          width={40}
                          height={40}
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-[10px] text-muted">
                          No image
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-text">
                      <span className="block max-w-[12rem] break-words">{rim.name}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={rim.status} />
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-muted xl:table-cell">
                      {rim.color_name ?? "-"}
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-muted xl:table-cell">
                      {rim.finish_name ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">
                      <span className="block max-w-[8rem] break-words">{rim.brand_name ?? "-"}</span>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-muted xl:table-cell">
                      {new Date(rim.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium">
                      <div className="flex justify-end">
                        <RimActions rim={rim} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {total} {total === 1 ? "rim" : "rims"} · Page {page} of {pageCount}
            </p>
            <nav aria-label="Pagination" className="flex items-center gap-2">
              {page > 1 ? (
                <Link
                  href={buildRimsUrl(state, page - 1)}
                  className="admin-btn admin-btn-secondary"
                >
                  Previous
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-muted"
                >
                  Previous
                </span>
              )}
              {page < pageCount ? (
                <Link
                  href={buildRimsUrl(state, page + 1)}
                  className="admin-btn admin-btn-secondary"
                >
                  Next
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-muted"
                >
                  Next
                </span>
              )}
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
