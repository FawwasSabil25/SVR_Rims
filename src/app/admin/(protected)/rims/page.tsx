import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getRims } from "@/lib/rims/query";
import { setRimStatus, deleteRim } from "@/lib/rims/actions";
import { getPublicUrl } from "@/lib/storage";
import ConfirmDeleteButton from "./ConfirmDeleteButton";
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
          className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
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

      <div className="overflow-hidden rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Thumbnail</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Color</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Finish</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Brand</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Created</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {rims.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                  No rims found.{" "}
                  <Link href="/admin/rims/new" className="font-medium text-indigo-600 hover:text-indigo-500">
                    Add one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              rims.map((rim: RimRow) => (
                <tr key={rim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {rim.thumb_key ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getPublicUrl(rim.thumb_key)}
                        alt={rim.name}
                        className="h-10 w-10 rounded-md border border-gray-200 object-cover"
                        width={40}
                        height={40}
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 bg-gray-100 text-[10px] text-gray-400">
                        No image
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rim.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        rim.status === "published" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {rim.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rim.color_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rim.finish_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rim.brand_name ?? "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(rim.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/rims/${rim.id}/edit`} className="text-indigo-600 hover:text-indigo-900">
                        Edit
                      </Link>

                      {rim.status === "draft" ? (
                        <form action={setRimStatus} className="inline">
                          <input type="hidden" name="id" value={rim.id} />
                          <input type="hidden" name="status" value="published" />
                          <button
                            type="submit"
                            className="text-green-600 hover:text-green-900 disabled:cursor-not-allowed disabled:opacity-40"
                            disabled={!rim.image_key}
                            title={rim.image_key ? "Publish rim" : "Image required to publish"}
                          >
                            Publish
                          </button>
                        </form>
                      ) : (
                        <form action={setRimStatus} className="inline">
                          <input type="hidden" name="id" value={rim.id} />
                          <input type="hidden" name="status" value="draft" />
                          <button type="submit" className="text-gray-600 hover:text-gray-900">
                            Unpublish
                          </button>
                        </form>
                      )}

                      <form action={deleteRim} className="inline">
                        <input type="hidden" name="id" value={rim.id} />
                        <ConfirmDeleteButton message={`Delete "${rim.name}"? This cannot be undone.`} />
                      </form>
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