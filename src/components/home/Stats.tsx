import StatsRow from "@/components/catalog/StatsRow";
import { PublishedRim } from "@/lib/catalog/query";

type StatsProps = {
  rims: PublishedRim[];
};

export default function Stats({ rims }: StatsProps) {
  return <StatsRow rims={rims} className="mb-16" />;
}
