"use client";

import { useEffect, useRef, useState } from "react";
import PhotoSlot from "@/components/home/PhotoSlot";
import { HOME_PHOTOS } from "@/lib/home-photos";

export default function Gallery() {
  const galleryPhotos = HOME_PHOTOS.slice(1, 9);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const selectedPhoto = selectedIndex === null ? null : galleryPhotos[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex]);

  return (
    <section className="mb-16">
      <h2 className="display-heading text-[32px] tracking-tight text-text">Gallery</h2>
      <div className="mt-6 overflow-clip rounded-xl border border-border [overflow-clip-margin:1px]">
        <div className="-ml-px -mt-px grid grid-cols-2 min-[768px]:grid-cols-3 min-[1100px]:grid-cols-4">
          {galleryPhotos.map((photo, index) => (
            <figure
              key={index}
              className="flex flex-col border-t border-l border-border bg-surface"
            >
              {photo.src ? (
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className="block w-full cursor-zoom-in"
                  aria-label={`View larger image: ${photo.alt}`}
                >
                  <PhotoSlot
                    src={photo.src}
                    alt={photo.alt}
                    aspectRatio="4 / 3"
                    bordered={false}
                    loading="lazy"
                  />
                </button>
              ) : (
                <PhotoSlot
                  alt={photo.alt}
                  aspectRatio="4 / 3"
                  bordered={false}
                  loading="lazy"
                />
              )}
              {photo.caption && (
                <figcaption className="px-3 pb-3 pt-1 text-[13px] text-muted">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>

      {selectedPhoto?.src && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.alt}
            className="relative flex max-h-full max-w-full items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <figure className="relative max-h-[85vh] max-w-[min(92vw,900px)] overflow-hidden rounded-xl bg-surface shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                className="block max-h-[85vh] w-auto max-w-full object-contain"
              />
              {selectedPhoto.author && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-sm text-white">
                  Photo by {selectedPhoto.author}
                </figcaption>
              )}
            </figure>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close image popup"
              className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/70 text-white transition-colors hover:bg-black"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
