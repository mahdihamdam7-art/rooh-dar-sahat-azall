> **مدل دادهٔ نسل وب/PWA — مرجع تاریخی و منبع استخراج.** این جدول schema قطعی اپلیکیشن چندسکویی جاری نیست. مدل مفهومی جاری در بخش مدل دادهٔ پروندهٔ مادر تعریف شده و تبدیل آن به schema اجرایی پس از انتخاب فناوری و طراحی پایگاه داده انجام می‌شود.

---

# مدل داده — نسخهٔ 1.0.0

این مدل در نسخهٔ فعلی محلی است و نام و معنای فیلدها باید هنگام مهاجرت به پایگاه داده حفظ شوند.

| موجودیت | فیلدهای اصلی | کاربرد |
|---|---|---|
| UserProfile | displayName, institution, field | اطلاعات نمایشی محلی |
| AcademicCourse | id, title, instructor, term, credits, schedule | درس دانشگاهی |
| Task | id, title, course, dueDate, category, status | تکلیف یا موعد |
| KnowledgeEntry | id, title, body, epistemic, domain, source, limits | مدخل دانشی |
| Source | id, title, authors, year, venue, doi, url, status, notes | ارجاع و وضعیت بررسی |
| StudyDocument | id, title, fileName, text, output, createdAt, method | متن درس و خروجی استخراج |
| Flashcard | id, front, back, source, dueAt, intervalDays, repetitions | مرور فاصله‌دار |
| ResearchProject | id, title, question, method, status, notes | پروژهٔ پژوهش |
| JournalEntry | id, title, body, createdAt | تأمل شخصی |
| KnowledgeConnection | id, from, to, relation, body | پیوند مفهومی دستی |
| AnalysisSheet | id, title, meta, body, limits, epistemic | بررسی ادعا |
| ClinicalAttempt | id, caseId, report, score, rubric, createdAt | تمرین پروندهٔ فرضی |
| SalonMessage | persona, role, text, createdAt | گفت‌وگوی بازسازی‌شده |
| VocabularyItem | id, word, language, meaning | واژگان زبان |
| AppearanceSettings | accent, fontScale, density, motion | تنظیمات ظاهر |
| ColorMeaning | colorName, meaning | معانی قراردادی رنگ |

## قواعد اعتبارسنجی برای backend آینده
- epistemic باید از فهرست کنترل‌شدهٔ سند مادر باشد.
- DOI فقط از ورودی دستی یا منبع تأییدشده پذیرفته شود؛ ساخت DOI از عنوان ممنوع.
- امتیاز ClinicalAttempt عدد صحیح ۰ تا ۱۰۰؛ قبولی فقط در صورت score >= 75.
- dueAt معتبر و intervalDays صفر یا مثبت باشد.
- from و to در KnowledgeConnection یکسان نباشند.
- در نسخهٔ چندکاربره هر موجودیت owner_id لازم دارد و RLS برای خواندن/ویرایش/حذف اعمال شود.
