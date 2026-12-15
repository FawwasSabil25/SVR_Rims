import DeleteButton from "../DeleteButton";
import { deleteTag } from "./actions";

export default function TagList({ tags, kind }: { tags: Tag[]; kind: "build" | "style" }) {
  if (tags.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm text-muted">No {kind} tags yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-surface">
          <tr>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Name</th>
            <th className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Rims</th>
            <th className="whitespace-nowrap px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tags.map((tag) => (
            <tr key={tag.id} className="hover:bg-surface">
              <td className="px-6 py-4 text-sm font-medium text-text">{tag.name}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-muted">
                {tag.rim_count} rim{tag.rim_count === 1 ? "" : "s"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <form action={deleteTag} className="inline">
                  <input type="hidden" name="id" />
                  <input type="hidden" name="kind" />
                  <DeleteButton itemId={tag.id} itemName={tag.name} kind={kind} />
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Tag {
  id: string;
  name: string;
  kind: "build" | "style";
  rim_count: number;
}
