import { redirect } from "next/navigation";

// Temporary: the homepage arrives in Stage 7b. Metadata now lives on /catalog.
export default function Home() {
  redirect("/catalog");
}
