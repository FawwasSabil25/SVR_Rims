type PhotoSlotProps = {
  src?: string;
  alt: string;
  aspectRatio: string;
};

export default function PhotoSlot({ src, alt, aspectRatio }: PhotoSlotProps) {
  return (
    <div
      className="w-full overflow-hidden rounded-xl border border-border bg-surface"
      style={{ aspectRatio }}
      aria-hidden={src ? undefined : true}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
