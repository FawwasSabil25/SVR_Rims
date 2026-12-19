import { requireAdmin } from "@/lib/auth/requireAdmin";

export default async function UsersPage() {
  await requireAdmin();

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <h2 className="text-base/6 font-semibold text-text">Coming soon</h2>
      <p className="mt-2 max-w-prose text-sm/6 text-muted">
        Public accounts are planned here. Visitors will be able to sign up, save
        favorite rims, and upload their own wheels for review.
      </p>
    </div>
  );
}
