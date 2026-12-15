import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getTags } from "@/lib/admin/query";
import TagForm from "./TagForm";
import TagList from "./TagList";

export default async function TagsPage() {
  const { supabase } = await requireAdmin();
  const { buildTags, styleTags } = await getTags(supabase);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Tags</h2>
        <p className="mt-1 text-sm text-muted">Manage build and style tags.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div>
            <h3 className="text-sm font-medium text-text">Build Tags</h3>
          </div>
          <TagList tags={buildTags} kind="build" />
        </div>
        <div className="min-w-0 space-y-4">
          <div>
            <h3 className="text-sm font-medium text-text">Style Tags</h3>
          </div>
          <TagList tags={styleTags} kind="style" />
        </div>
      </div>

      <div className="max-w-sm">
        <TagForm />
      </div>
    </div>
  );
}
