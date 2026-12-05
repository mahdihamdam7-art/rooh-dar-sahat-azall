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
            <Link
              to={m.to}
              className="card flex items-center gap-3 p-4"
              style={{ borderColor: m.accent === "#292727" ? "#777777" : m.accent + "66" }}
            >
              <span
                className="shrink-0 rounded-full p-2"
                style={{ backgroundColor: m.accent + "20" }}
              >
                <Icon
                  className="size-5"
                  strokeWidth={1.65}
                  style={{ color: m.accent === "#292727" ? "#E9E4D9" : m.accent }}
                />
              </span>
              <span className="min-w-0 truncate text-sm">{m.fa}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
