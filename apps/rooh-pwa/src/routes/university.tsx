import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { SimpleTabs } from "@/components/app/Tabs";
import { pageHead, WEEKDAYS } from "@/lib/head";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/university")({
  head: () => pageHead("دانشگاه", "نیم‌سال‌ها، درس‌ها، برنامهٔ هفتگی، تکالیف و آزمون‌ها."),
  component: University,
});

type Tab = "courses" | "assignments" | "semesters";

function University() {
  const [tab, setTab] = useState<Tab>("courses");
  const semesters = (useRecords("semester").list ?? [])
    .filter((s) => !s.archived)
    .map((s) => s.title);
  const courses = (useRecords("course").list ?? []).filter((s) => !s.archived).map((s) => s.title);
  return (
    <div>
      <ModuleArtwork name="earth" caption="دانشگاه · انسان و جهانِ آموختن" />
      <SimpleTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "courses", label: "درس‌ها" },
          { id: "assignments", label: "تکالیف و آزمون" },
          { id: "semesters", label: "نیم‌سال‌ها" },
        ]}
      />
      {tab === "semesters" && (
        <RecordModule
          kind="semester"
          titleLabel="نام نیم‌سال (مثلاً پاییز ۱۴۰۵)"
          showLabels={false}
          addText="نیم‌سال"
          fields={[
            { key: "start", label: "شروع", type: "date" },
            { key: "end", label: "پایان", type: "date" },
            { key: "status", label: "وضعیت", type: "select", options: ["جاری", "آینده", "گذشته"] },
          ]}
          emptyText="نیم‌سالی ثبت نشده. اول یک نیم‌سال بسازید تا درس‌ها را به آن نسبت دهید."
        />
      )}
      {tab === "courses" && (
        <RecordModule
          kind="course"
          titleLabel="نام درس"
          showLabels={false}
          addText="درس"
          filterKey="semester"
          fields={[
            { key: "semester", label: "نیم‌سال", type: "select", options: semesters },
            { key: "instructor", label: "استاد" },
            { key: "code", label: "کد درس", dir: "ltr" },
            { key: "group", label: "گروه" },
            { key: "day", label: "روز کلاس", type: "select", options: WEEKDAYS },
            { key: "start", label: "ساعت شروع", type: "time" },
            { key: "end", label: "ساعت پایان", type: "time" },
            { key: "room", label: "محل کلاس" },
            { key: "exam", label: "تاریخ آزمون پایانی", type: "date" },
          ]}
          emptyText="درسی ثبت نشده."
        />
      )}
      {tab === "assignments" && (
        <RecordModule
          kind="assignment"
          titleLabel="عنوان"
          showLabels={false}
          addText="تکلیف/آزمون"
          filterKey="course"
          fields={[
            { key: "course", label: "درس", type: "select", options: courses },
            {
              key: "type",
              label: "نوع",
              type: "select",
              options: ["تکلیف", "آزمون", "ارائه", "پروژه"],
            },
            { key: "due", label: "موعد", type: "date" },
            {
              key: "status",
              label: "وضعیت",
              type: "select",
              options: ["انجام‌نشده", "در حال انجام", "تحویل‌شده"],
            },
          ]}
          emptyText="تکلیف یا آزمونی ثبت نشده."
        />
      )}
    </div>
  );
}
