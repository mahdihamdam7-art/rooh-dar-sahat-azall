import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/archive")({
  head: () => pageHead("آرشیو و پشتیبان", "آرشیو و پشتیبان"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
