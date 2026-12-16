"use client";

interface DeleteButtonProps {
  itemId: string;
  itemName: string;
}

export default function DeleteButton({ itemId, itemName }: DeleteButtonProps) {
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

      form.requestSubmit();
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="admin-btn admin-btn-danger-outline"
    >
      Delete
    </button>
  );
}
