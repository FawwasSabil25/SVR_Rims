export interface ChoiceChipOption {
  value: string;
  label: string;
}

interface ChoiceChipsProps {
  name: string;
  value: string;
  options: ChoiceChipOption[];
  onChange: (value: string) => void;
  describedBy?: string;
}

export default function ChoiceChips({
  name,
  value,
  options,
  onChange,
  describedBy,
}: ChoiceChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const id = `${name}-${option.value || "unknown"}`;

        return (
          <label key={id} htmlFor={id} className="admin-choice min-w-0">
            <input
              id={id}
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              aria-describedby={describedBy}
            />
            <span className="break-words">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}
