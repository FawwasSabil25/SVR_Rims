import PhotoSlot from "@/components/home/PhotoSlot";
import { HOME_PHOTOS } from "@/lib/home-photos";

export default function Gallery() {
  const galleryPhotos = HOME_PHOTOS.slice(1, 9);

  return (
    <section className="mb-16">
      <h2 className="text-xl font-bold tracking-tight text-text md:text-2xl">Gallery</h2>
      <div className="mt-6 overflow-clip rounded-xl border border-border [overflow-clip-margin:1px]">
        <div className="-ml-px -mt-px grid grid-cols-2 min-[768px]:grid-cols-3 min-[1100px]:grid-cols-4">
          {galleryPhotos.map((photo, index) => (
            <figure
              key={index}
              className="flex flex-col border-t border-l border-border bg-surface"
            >
              <PhotoSlot
                src={photo.src}
                alt={photo.alt}
                aspectRatio="4 / 3"
                bordered={false}
                loading="lazy"
              />
              {photo.caption && (
                <figcaption className="px-3 pb-3 pt-1 text-[13px] text-muted">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
