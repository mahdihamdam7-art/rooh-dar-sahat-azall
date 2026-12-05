export function SimpleTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (t: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="mb-5 flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`shrink-0 rounded-md px-3 py-1.5 text-sm transition-colors ${value === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
