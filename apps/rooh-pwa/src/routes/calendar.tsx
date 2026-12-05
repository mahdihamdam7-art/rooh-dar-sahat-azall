import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/calendar")({
  head: () => pageHead("تقویم", "تقویم"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
