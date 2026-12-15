type PhotoSlotProps = {
  src?: string;
  alt: string;
  aspectRatio: string;
  bordered?: boolean;
  loading?: "eager" | "lazy";
};

export default function PhotoSlot({
  src,
  alt,
  aspectRatio,
  bordered = true,
  loading,
}: PhotoSlotProps) {
  return (
    <div
      className={`w-full overflow-hidden bg-surface ${
        bordered ? "rounded-xl border border-border" : ""
      }`}
      style={{ aspectRatio }}
      aria-hidden={src ? undefined : true}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
