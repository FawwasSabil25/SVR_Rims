import DeleteButton from "../DeleteButton";
import { deleteTag } from "./actions";

export default function TagList({ tags, kind }: { tags: Tag[]; kind: "build" | "style" }) {
  if (tags.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 px-4 py-8 text-center">
        <p className="text-gray-500">No {kind} tags yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tags.map((tag) => (
        <div
          key={tag.id}
          className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 shadow-sm"
        >
          <div>
            <p className="font-medium text-gray-900">{tag.name}</p>
            <p className="text-xs text-gray-500">{tag.rim_count} rim{tag.rim_count === 1 ? "" : "s"}</p>
          </div>
          <form action={deleteTag}>
            <input type="hidden" name="id" />
            <input type="hidden" name="kind" />
            <DeleteButton itemId={tag.id} itemName={tag.name} kind={kind} />
          </form>
        </div>
      ))}
    </div>
  );
}

interface Tag {
  id: string;
  name: string;
  kind: "build" | "style";
  rim_count: number;
}
