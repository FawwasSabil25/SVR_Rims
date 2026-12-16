// Display labels for enum values

export const LUGS_LABELS: Record<string, string> = {
  "4_lugs": "4 Lugs",
  "5_lugs": "5 Lugs",
  "6_lugs": "6 Lugs",
  centerlocks: "Centerlocks",
  any: "Any",
};

export const CONSTRUCTION_LABELS: Record<string, string> = {
  monoblock: "Monoblock",
  "2_piece": "2 Piece",
  "3_piece": "3 Piece",
};

export const PROFILE_LABELS: Record<string, string> = {
  flat: "Flat",
  dish: "Dish",
  deep_dish: "Deep Dish",
};

export const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  published: "Published",
};

// Label for empty/unknown option
export const UNKNOWN_LABEL = "Unknown";

// Get label for any enum, or original value if not found
export function getEnumLabel<T extends Record<string, string>>(map: T, value: string | null): string {
  if (value === null || value === "") return UNKNOWN_LABEL;
  return (map as Record<string, string>)[value] || value;
}
