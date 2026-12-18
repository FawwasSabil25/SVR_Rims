import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getRims } from "@/lib/rims/query";
import { setRimStatus, deleteRim } from "@/lib/rims/actions";
import { getPublicUrl } from "@/lib/storage";
import ConfirmDeleteButton from "./ConfirmDeleteButton";
import ActionForm from "../ActionForm";
import Link from "next/link";

const STATUS_OPTIONS = ["all", "draft", "published"] as const;
type StatusFilter = (typeof STATUS_OPTIONS)[number];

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

export default async function RimsPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string }>;
}) {
  const { supabase } = await requireAdmin();

  const params = searchParams ? await searchParams : undefined;
  const statusParam = params?.status as StatusFilter | undefined;
  const statusFilter = STATUS_OPTIONS.includes(statusParam ?? "all")
    ? (statusParam as StatusFilter)
    : "all";

  const { rims } = await getRims(supabase, statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text">Rims</h2>
          <p className="mt-1 text-sm text-muted">Manage rims in your collection.</p>
        </div>
        <Link
          href="/admin/rims/new"
          className="admin-btn admin-btn-primary"
        >
          + Add Rim
        </Link>
      </div>

      {/* Status filter (plain GET forms) */}
      <div className="flex gap-2">
        {STATUS_OPTIONS.map((status) => (
          <form key={status} action="/admin/rims">
            <input type="hidden" name="status" value={status} />
            <button
              type="submit"
              className={`inline-flex min-h-[40px] items-center rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                statusFilter === status
                  ? "border-accent bg-accent-surface font-semibold text-accent"
                  : "border-border bg-surface text-muted hover:text-text"
              }`}
            >
              {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          </form>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-surface">
            <tr>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Thumbnail</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Name</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Status</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Color</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Finish</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Brand</th>
              <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Created</th>
              <th className="whitespace-nowrap px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rims.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-muted">
                  No rims found.{" "}
                  <Link href="/admin/rims/new" className="admin-link font-medium">
                    Add one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              rims.map((rim: RimRow) => (
                <tr key={rim.id} className="hover:bg-surface">
                  <td className="px-6 py-4 whitespace-nowrap">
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text">{rim.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        rim.status === "published"
                          ? "border-success bg-success/10 text-success"
                          : "border-border text-muted"
                      }`}
                    >
                      {rim.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{rim.color_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{rim.finish_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{rim.brand_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                    {new Date(rim.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/rims/${rim.id}/edit`} className="admin-btn admin-btn-secondary whitespace-nowrap">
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}