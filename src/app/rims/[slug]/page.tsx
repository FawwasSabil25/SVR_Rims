import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogPage from "@/components/catalog/CatalogPage";
import { getPublishedRims } from "@/lib/catalog/query";

export const revalidate = 60;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

function formatSpec(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateStaticParams() {
  try {
    const rims = await getPublishedRims();
    return rims.map((rim) => ({ slug: rim.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const rims = await getPublishedRims();
  const rim = rims.find((item) => item.slug === slug);

  if (!rim) {
    notFound();
  }

  const specs = [
    rim.brand,
    rim.color,
    rim.finish,
    rim.lugs && formatSpec(rim.lugs),
    rim.construction && formatSpec(rim.construction),
    rim.profile && formatSpec(rim.profile),
  ].filter((value): value is string => Boolean(value));

  const description =
    specs.length > 0 ? `${rim.name}: ${specs.join(", ")}` : rim.name;
  const path = `/rims/${rim.slug}`;

  return {
    title: rim.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "SVR Rims",
      locale: "en_US",
      title: rim.name,
      description,
      url: path,
      images: [rim.thumbUrl],
    },
    twitter: {
      card: "summary",
      title: rim.name,
      description,
      images: [rim.thumbUrl],
    },
  };
}

export default async function RimPage({ params }: Props) {
  const { slug } = await params;
  return <CatalogPage highlightSlug={slug} />;
}
