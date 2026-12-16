import CategoriesPage from "@/components/catalog/CategoriesPage";

export const revalidate = 60;

export const metadata = {
  title: "Categories | CDID Rim Showcase",
  description:
    "Browse rim categories for Car Driving Indonesia and open the matching wheels in the catalog.",
};

export default function CategoriesRoute() {
  return <CategoriesPage />;
}
