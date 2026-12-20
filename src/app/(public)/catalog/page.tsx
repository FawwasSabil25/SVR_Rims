import CatalogPage from "@/components/catalog/CatalogPage";

export const revalidate = 60;

export const metadata = {
  title: "Catalog",
  description: "Browse custom rims for Car Driving Indonesia, filter by specs, and copy the Roblox Asset ID.",
};

export default function CatalogRoute() {
  return <CatalogPage />;
}
