"use client";

export default function ConfirmDeleteButton({ message }: { message: string }) {
    return (
    <button
        type="submit"
        className="text-red-600 hover:text-red-900"
        onClick={(e) => {
            if (!window.confirm(message)) e.preventDefault();
        }}
    >
        Delete
    </button>
    );
}