export interface ChipCheckboxItem {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

interface ChipCheckboxesProps {
  items: ChipCheckboxItem[];
  describedBy?: string;
  invalid?: boolean;
}

export default function ChipCheckboxes({
  items,
  describedBy,
  invalid = false,
}: ChipCheckboxesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const id = `${item.name}-${item.value}`;

        return (
          <label key={item.value} htmlFor={id} className="admin-choice min-w-0">
            <input
              id={id}
              type="checkbox"
              name={item.name}
              value={item.value}
              checked={item.checked}
              onChange={(e) => item.onChange(e.target.checked)}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            />
            <span className="break-words">{item.label}</span>
          </label>
        );
      })}
    </div>
  );
}
