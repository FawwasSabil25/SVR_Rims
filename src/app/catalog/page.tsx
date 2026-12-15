import CatalogPage from "@/components/catalog/CatalogPage";

export const revalidate = 60;

export const metadata = {
  title: "CDID Rim Showcase",
  description: "Browse custom rims for Car Driving Indonesia, filter by specs, and copy the Roblox Asset ID.",
};

export default function CatalogRoute() {
  return <CatalogPage />;
}
