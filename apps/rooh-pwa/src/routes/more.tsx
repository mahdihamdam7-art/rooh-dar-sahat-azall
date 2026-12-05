import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { MODULES } from "@/lib/modules";

export const Route = createFileRoute("/more")({
  head: () => pageHead("همهٔ بخش‌ها", "فهرست همهٔ ماژول‌های سامانه."),
  component: More,
});

function More() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {MODULES.map((m) => {
        const Icon = m.icon;
        return (
          <li key={m.to}>
            <Link to={m.to} className="card flex items-center gap-3 p-4">
              <Icon className="size-5 shrink-0 text-primary" strokeWidth={1.4} />
              <span className="min-w-0 truncate text-sm">{m.fa}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
