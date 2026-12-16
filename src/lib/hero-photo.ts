import { existsSync } from "node:fs";
import { join } from "node:path";
import type { HomePhoto } from "./home-photos";
import type { ResolvedHeroPhoto, ResolvedHeroPhotos } from "@/components/HeroBackdrop";

function publicFileExists(path?: string) {
  if (!path) return false;
  return existsSync(join(process.cwd(), "public", path.replace(/^\/+/, "")));
}

export function resolveHeroPhoto(photo: HomePhoto): ResolvedHeroPhoto | null {
  const src = publicFileExists(photo.src) ? photo.src : undefined;
  if (!src) return null;

  const srcSmall = publicFileExists(photo.srcSmall) ? photo.srcSmall : undefined;
  const width = photo.width ?? 2000;
  const height = photo.height ?? 1000;
  const smallWidth = photo.smallWidth ?? 900;
  const srcSet = [srcSmall ? `${srcSmall} ${smallWidth}w` : null, `${src} ${width}w`]
    .filter(Boolean)
    .join(", ");

  return { src, srcSet, width, height };
}

export function resolveHeroPhotos(photos: {
  light: HomePhoto;
  dark: HomePhoto;
}): ResolvedHeroPhotos {
  return {
    light: resolveHeroPhoto(photos.light),
    dark: resolveHeroPhoto(photos.dark),
  };
}
