import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/map")({
  head: () => pageHead("نقشهٔ دانش", "نقشهٔ دانش"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
