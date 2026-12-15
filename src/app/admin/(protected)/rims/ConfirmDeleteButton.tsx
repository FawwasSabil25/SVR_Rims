"use client";

export default function ConfirmDeleteButton({ message }: { message: string }) {
    return (
    <button
        type="submit"
        className="admin-btn admin-btn-danger-outline"
        onClick={(e) => {
            if (!window.confirm(message)) e.preventDefault();
        }}
    >
        Delete
    </button>
    );
}