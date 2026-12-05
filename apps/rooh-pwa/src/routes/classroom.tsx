import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/classroom")({
  head: () => pageHead("کلاس هوشمند", "کلاس هوشمند"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
