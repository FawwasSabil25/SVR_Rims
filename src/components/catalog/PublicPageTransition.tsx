"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { PageTransition } from "@/components/animate-ui/components/page-transition";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
  };
}

function getSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

type PublicPageTransitionProps = {
  children: ReactNode;
};

export default function PublicPageTransition({ children }: PublicPageTransitionProps) {
  const reducedMotion = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return <PageTransition effect="bands">{children}</PageTransition>;
}
