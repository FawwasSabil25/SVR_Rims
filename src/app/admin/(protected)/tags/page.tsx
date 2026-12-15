import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getTags } from "@/lib/admin/query";
import TagForm from "./TagForm";
import TagList from "./TagList";

export default async function TagsPage() {
  const { supabase } = await requireAdmin();
  const { tags } = await getTags(supabase);
  const sortedTags = [...tags].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Tags</h2>
        <p className="mt-1 text-sm text-muted">Manage tags.</p>
      </div>

      <TagList tags={sortedTags} />

      <div className="max-w-sm">
        <TagForm />
      </div>
    </div>
  );
}
