import CatalogPage from "@/components/catalog/CatalogPage";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export default async function RimPage({ params }: Props) {
  const { slug } = await params;
  return <CatalogPage highlightSlug={slug} />;
}
