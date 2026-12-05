import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/clinic")({
  head: () => pageHead("آزمایشگاه بالینی", "آزمایشگاه بالینی"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
