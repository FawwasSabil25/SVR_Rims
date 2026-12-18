import type { ReactNode } from "react";
import PublicPageTransition from "@/components/catalog/PublicPageTransition";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicPageTransition>{children}</PublicPageTransition>;
}
