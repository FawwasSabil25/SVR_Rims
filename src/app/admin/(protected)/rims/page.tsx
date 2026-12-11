import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getRims } from "@/lib/rims/query";
import Link from "next/link";

const STATUS_OPTIONS = ["all", "draft", "published"] as const;
type StatusFilter = (typeof STATUS_OPTIONS)[number];

export default async function RimsPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const { supabase } = await requireAdmin();

  const statusParam = searchParams?.status as StatusFilter | undefined;
  const statusFilter = STATUS_OPTIONS.includes(statusParam ?? "all")
    ? (statusParam as StatusFilter)
    : "all";

  const { rims } = await getRims(supabase, statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Rims</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage rims in your collection.
          </p>
        </div>
        <Link
          href="/admin/rims/new"
          className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          + Add Rim
        </Link>
      </div>

      {/* Status filter */}
      <div className="flex gap-2">
        {STATUS_OPTIONS.map((status) => (
          <form key={status} action="/admin/rims">
            <input type="hidden" name="status" value={status} />
            <button
              type="submit"
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                statusFilter === status
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          </form>
        ))}
      </div>

      {/* Rims table */}
      <div className="overflow-hidden rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Color
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Finish
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Brand
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Created
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {rims.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  No rims found.{" "}
                  <Link
                    href="/admin/rims/new"
                    className="font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    Add one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              rims.map((rim: { id: string; name: string; status: string; color_name: string | null; finish_name: string | null; brand_name: string | null; created_at: string; image_key: string | null }) => (
                <tr key={rim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {rim.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        rim.status === "published"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {rim.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {rim.color_name ?? "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {rim.finish_name ?? "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {rim.brand_name ?? "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(rim.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/rims/${rim.id}/edit`}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        Edit
                      </Link>
                      {rim.status === "draft" ? (
                        <form
                          action="/admin/rims/set-status"
                          className="inline"
                        >
                          <input type="hidden" name="id" value={rim.id} />
                          <input type="hidden" name="status" value="published" />
                          <button
                            type="submit"
                            className="text-green-600 hover:text-green-900"
                            disabled={!rim.image_key}
                            title={rim.image_key ? "Publish rim" : "Image required to publish"}
                          >
                            Publish
                          </button>
                        </form>
                      ) : (
                        <form
                          action="/admin/rims/set-status"
                          className="inline"
                        >
                          <input type="hidden" name="id" value={rim.id} />
                          <input type="hidden" name="status" value="draft" />
                          <button
                            type="submit"
                            className="text-gray-600 hover:text-gray-900"
                          >
                            Unpublish
                          </button>
                        </form>
                      )}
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
