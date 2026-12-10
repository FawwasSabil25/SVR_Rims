import type { Metadata } from "next";

// Root layout for /admin/* routes — provides noindex metadata only
// Auth checks and redirects are handled in sub-layouts and pages

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
