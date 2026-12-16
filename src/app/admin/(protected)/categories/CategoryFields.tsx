"use client";

import { useState } from "react";

interface CategoryFieldsProps {
  idPrefix: string;
  defaultName?: string;
  defaultDescription?: string;
  defaultSortOrder?: number;
}

export default function CategoryFields({
  idPrefix,
  defaultName = "",
  defaultDescription = "",
  defaultSortOrder = 0,
}: CategoryFieldsProps) {
  const [description, setDescription] = useState(defaultDescription);
  const nameId = `${idPrefix}-name`;
  const descriptionId = `${idPrefix}-description`;
  const counterId = `${idPrefix}-description-counter`;
  const sortOrderId = `${idPrefix}-sort-order`;

  return (
    <>
      <div>
        <label htmlFor={nameId} className="block text-sm font-medium text-text">
          Name
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          required
          maxLength={60}
          placeholder="e.g., Motorsport"
          defaultValue={defaultName}
          className="admin-input mt-1 block w-full"
        />
      </div>
      <div>
        <label htmlFor={descriptionId} className="block text-sm font-medium text-text">
          Description
        </label>
        <textarea
          id={descriptionId}
          name="description"
          rows={3}
          maxLength={200}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-describedby={counterId}
          placeholder="Optional. What belongs in this category?"
          className="admin-input mt-1 block w-full"
        />
        <p id={counterId} className="mt-1 text-right text-xs text-muted">
          {description.length} / 200
        </p>
      </div>
      <div>
        <label htmlFor={sortOrderId} className="block text-sm font-medium text-text">
          Sort order
        </label>
        <input
          id={sortOrderId}
          name="sort_order"
          type="number"
          step={1}
          required
          defaultValue={defaultSortOrder}
          className="admin-input mt-1 block w-28"
        />
      </div>
    </>
  );
}
