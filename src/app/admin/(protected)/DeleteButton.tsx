"use client";

interface DeleteButtonProps {
  itemId: string;
  itemName: string;
  kind?: "build" | "style";
}

export default function DeleteButton({ itemId, itemName, kind }: DeleteButtonProps) {
  const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!confirm(`Delete "${itemName}"?`)) {
      e.preventDefault();
      return;
    }

    const form = e.currentTarget.form;
    if (form) {
      const idInput = form.querySelector('input[name="id"]');
      if (idInput) {
        (idInput as HTMLInputElement).value = itemId;
      }

      if (kind !== undefined) {
        const kindInput = form.querySelector('input[name="kind"]');
        if (kindInput) {
          (kindInput as HTMLInputElement).value = kind;
        }
      }

      form.requestSubmit();
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="text-sm text-red-600 hover:text-red-800"
    >
      Delete
    </button>
  );
}
