import Link from "next/link";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import {
  getDashboardCounts,
  getNeedsAttentionRims,
  getRecentRims,
} from "@/lib/rims/query";
import { getPublicUrl } from "@/lib/storage";

export default async function AdminPage() {
  const { supabase } = await requireAdmin();

  const [counts, recent, attention] = await Promise.all([
    getDashboardCounts(supabase),
    getRecentRims(supabase, 4),
    getNeedsAttentionRims(supabase),
  ]);

  const stats = [
    { label: "Total rims", value: counts.total, href: "/admin/rims" },
    { label: "Published", value: counts.published, href: "/admin/rims?status=published" },
    { label: "Draft", value: counts.draft, href: "/admin/rims?status=draft" },
    { label: "Brands", value: counts.brands, href: "/admin/brands" },
  ];

  const visibleAttention = attention.rims.slice(0, 6);
  const extraAttention = attention.rims.length - visibleAttention.length;

  return (
    <div className="space-y-8">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="min-w-0">
            <Link
              href={stat.href}
              className="block h-full rounded-xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-border-hover"
            >
              <span className="block break-words text-xs font-medium uppercase tracking-wide text-muted">
                {stat.label}
              </span>
              <span className="mt-2 block text-2xl font-bold tabular-nums text-text">
                {stat.value}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="recently-added-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recently-added-heading" className="text-sm font-semibold text-text">
            Recently added
          </h2>
          <Link href="/admin/rims" className="admin-link text-sm font-medium">
            View all
          </Link>
        </div>

        {recent.rims.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted">
            No rims yet.{" "}
            <Link href="/admin/rims/new" className="admin-link font-medium">
              Add the first one
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recent.rims.map((rim) => (
              <li key={rim.id} className="min-w-0">
                <Link
                  href={`/admin/rims/${rim.id}/edit`}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors duration-150 hover:border-border-hover"
                >
                  <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-border bg-bg">
                    {rim.thumb_key ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getPublicUrl(rim.thumb_key)}
                        alt=""
                        width={400}
                        height={300}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-muted">No image</span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
                    <span className="break-words text-sm font-medium text-text" title={rim.name}>
                      {rim.name}
                    </span>
                    <span className="break-words text-xs text-muted" title={rim.brand_name ?? undefined}>
                      {rim.brand_name ?? "No brand"}
                    </span>
                    <span
                      className={`mt-1 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        rim.status === "published"
                          ? "border-success bg-success/10 text-success"
                          : "border-border text-muted"
                      }`}
                    >
                      {rim.status === "published" ? "Published" : "Draft"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="needs-attention-heading">
        <h2 id="needs-attention-heading" className="text-sm font-semibold text-text">
          Needs attention
        </h2>

        {attention.rims.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-border p-4 text-sm text-muted">
            Nothing needs attention right now.
          </p>
        ) : (
          <div className="mt-3 rounded-xl border border-border bg-surface">
            <ul className="divide-y divide-border">
              {visibleAttention.map((rim) => (
                <li
                  key={rim.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <span className="min-w-0 max-w-full break-words text-sm font-medium text-text" title={rim.name}>
                      {rim.name}
                    </span>
                    {rim.issues.map((issue) => (
                      <span
                        key={issue}
                        className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted"
                      >
                        {issue}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/admin/rims/${rim.id}/edit`}
                    className="admin-btn admin-btn-secondary shrink-0 whitespace-nowrap"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
            {extraAttention > 0 && (
              <p className="border-t border-border px-4 py-2 text-xs text-muted">
                +{extraAttention} more
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
