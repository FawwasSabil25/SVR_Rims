import { PublishedRim } from "@/lib/catalog/query";

type StatsRowProps = {
  rims: PublishedRim[];
  className?: string;
};

export default function StatsRow({ rims, className }: StatsRowProps) {
  // Key numbers read the full published list (`rims`), never the filtered list,
  // so they stay fixed while search and filters change.
  const stats = [
    { label: "Rims", value: rims.length },
    {
      label: "Brands",
      value: new Set(rims.map((rim) => rim.brand).filter((brand): brand is string => !!brand)).size,
    },
    {
      label: "Colors",
      value: new Set(rims.map((rim) => rim.color).filter((color): color is string => !!color)).size,
    },
    {
      label: "Finishes",
      value: new Set(rims.map((rim) => rim.finish).filter((finish): finish is string => !!finish)).size,
    },
    {
      label: "Newest",
      value: rims[0]?.name ?? "",
    },
  ].filter((stat) => stat.value !== 0 && stat.value !== "");

  if (stats.length === 0) return null;

  return (
    <div className={`${className ?? ""} border-y border-border bg-surface-on-band`}>
      <dl className="grid grid-cols-1 md:grid-flow-col md:auto-cols-fr md:grid-cols-none">
        {stats.map(({ label, value }, index) => (
          <div
            key={label}
            className={`min-w-0 border-border py-5 md:border-l md:px-6 ${
              index === 0 ? "pl-0 pr-0 md:pl-0 md:pr-6" : "border-t pl-0 md:border-t-0"
            }`}
          >
            <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {label}
            </dt>
            <dd className="mt-2 truncate text-[clamp(1.75rem,2.6vw,2.75rem)] font-bold leading-none tracking-[-0.03em] text-text">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
