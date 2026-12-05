import { createFileRoute } from "@tanstack/react-router";
import { Section, Empty } from "@/components/app/ui";
import { faDate, WEEKDAYS } from "@/lib/head";
import { str } from "@/lib/schema";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "تقویم | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "برنامهٔ محلی درس‌ها و تکالیف." },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { list: courses } = useRecords("course");
  const { list: assignments } = useRecords("assignment");
  const activeCourses = (courses ?? []).filter((course) => !course.archived);
  const upcoming = (assignments ?? [])
    .filter((item) => !item.archived && str(item, "due") && str(item, "status") !== "تحویل‌شده")
    .sort((a, b) => str(a, "due").localeCompare(str(b, "due")));

  return (
    <div className="space-y-6">
      <Section title="برنامهٔ هفتگی">
        {activeCourses.length ? (
          <div className="space-y-3">
            {WEEKDAYS.map((day) => {
              const dayCourses = activeCourses
                .filter((course) => str(course, "day") === day)
                .sort((a, b) => str(a, "start").localeCompare(str(b, "start")));
              return (
                <div className="card p-3" key={day}>
                  <h3 className="font-display text-primary">{day}</h3>
                  {dayCourses.length ? (
                    <ul className="mt-2 space-y-2">
                      {dayCourses.map((course) => (
                        <li
                          className="flex items-start justify-between gap-3 border-t border-border/60 pt-2"
                          key={course.id}
                        >
                          <div className="min-w-0">
                            <p className="truncate">{course.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {str(course, "instructor")} · {str(course, "room")}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs" dir="ltr">
                            {str(course, "start")}–{str(course, "end")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">کلاسی ثبت نشده</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Empty>برای دیدن برنامه، ابتدا درس‌ها را در بخش دانشگاه ثبت کن.</Empty>
        )}
      </Section>

      <Section title="موعدهای پیش رو">
        {upcoming.length ? (
          <ul className="space-y-2">
            {upcoming.map((item) => (
              <li className="card flex items-center justify-between gap-3 p-3" key={item.id}>
                <div className="min-w-0">
                  <p className="truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {str(item, "course")} · {str(item, "type")}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-primary">{faDate(str(item, "due"))}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>موعدی ثبت نشده است.</Empty>
        )}
      </Section>

      <div className="card space-y-2 p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display">Google Calendar</h2>
          <span className="text-xs text-muted-foreground">متصل نیست</span>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          این تقویم فعلاً فقط از داده‌های محلی دانشگاه و تکالیف استفاده می‌کند. اتصال Google
          Calendar تا زمان پیاده‌سازی OAuth داخل خود برنامه و تأیید مجوزهای لازم فعال نیست؛
          رویدادهای حساب ChatGPT به این صفحه منتقل نمی‌شوند.
        </p>
      </div>
    </div>
  );
}
