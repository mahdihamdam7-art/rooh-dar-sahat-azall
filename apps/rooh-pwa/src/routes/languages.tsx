import { createFileRoute } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/languages")({
  head: () => pageHead("زبان و مهارت", "زبان و مهارت"),
  component: () => <Empty>این بخش هنوز ساخته نشده است.</Empty>,
});
