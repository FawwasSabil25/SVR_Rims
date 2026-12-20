"use client";

import { useEffect, useRef, useState } from "react";
import PhotoSlot from "@/components/home/PhotoSlot";
import { HOME_PHOTOS } from "@/lib/home-photos";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Gallery() {
  const galleryPhotos = HOME_PHOTOS.slice(1, 9);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedPhoto = selectedIndex === null ? null : galleryPhotos[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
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
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelectedIndex(index);
                  }}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close image popup"
            onClick={() => setSelectedIndex(null)}
            className="absolute inset-0 cursor-default bg-[var(--overlay)] backdrop-blur-md"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.alt}
            tabIndex={-1}
            className="relative flex max-h-full max-w-full items-center justify-center"
          >
            <figure className="relative max-h-[85vh] max-w-[min(92vw,900px)] overflow-hidden rounded-xl bg-surface shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                width={selectedPhoto.width ?? 1600}
                height={selectedPhoto.height ?? 1200}
                className="block max-h-[85vh] w-auto max-w-full object-contain"
              />
              {selectedPhoto.author && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-[var(--overlay-strong)] px-4 py-3 text-sm text-[var(--on-media)]">
                  Photo by {selectedPhoto.author}
                </figcaption>
              )}
            </figure>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close image popup"
              className="group absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center p-1"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--on-media-border)] bg-[var(--overlay-strong)] text-[var(--on-media)] transition-colors group-hover:bg-[var(--overlay-solid)]">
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
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
