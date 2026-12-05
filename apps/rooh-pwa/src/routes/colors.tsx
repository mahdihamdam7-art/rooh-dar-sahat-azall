import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/colors")({
  head: () => pageHead("رنگ و نماد", "رنگ و نماد"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
