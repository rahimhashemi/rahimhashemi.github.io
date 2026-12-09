---
summary: "زیرساخت بک‌اند جاوا برای جمع‌آوری، اعتبارسنجی و ذخیره داده بازار رمزارز."
status: "مرحله اولیه"
focus: "دریافت و ذخیره داده بازار"
flow: ["کندل ساعتی CoinEx","اعتبارسنجی و نرمال‌سازی","ذخیره بدون اثر مضاعف","بازیابی REST"]
highlight: "اعتبارسنجی کل پاسخ پیش از ذخیره مشاهدات."
gallery: []
---

## مسئله

ایجاد زیرساخت قابل اعتماد داده بازار پیش از تحلیل. پاسخ صرافی ممکن است شامل قیمت نامعتبر، کندل ناقص، داده تکراری متعارض یا زمان غیرمنتظره باشد. دریافت تکراری نباید مشاهدات تاریخی را بدون اطلاع بازنویسی کند.

## معماری و مسئولیت اجزا

ساخت چندماژولی Maven با Java 21 سه بخش دارد:

- **core:** دامنه کندل و قرارداد منبع مستقل از فریم‌ورک.
- **ingest:** آداپتور HTTP صرافی CoinEx، پردازش پاسخ و تبدیل خطاهای منبع.
- **api:** REST مبتنی بر Spring MVC، هماهنگی پردازش، ذخیره JDBC، مهاجرت Flyway و پیکربندی برنامه.

فقط ماژول API قابل استقرار است. جریان فعلی با Java HttpClient و JdbcTemplate همگام و Blocking است، نه WebFlux واکنشی. [مستندات ماژول‌ها](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/README.md) را ببینید.

## رویکرد مهندسی

دریافت دستی شناسه نرمال‌شده بازار، دوره ساعتی و تعداد ۱ تا ۱۰۰۰ را می‌پذیرد. [آداپتور CoinEx](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/main/java/com/rahim/ingest/coinex/CoinExCandleSource.java) وضعیت HTTP، کد پاسخ، اندازه آرایه، هویت بازار، زمان میلی‌ثانیه‌ای و رشته‌های اعشاری را اعتبارسنجی می‌کند. [دامنه کندل](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/Candle.java) قیمت مثبت OHLC، حجم نامنفی، سازگاری سقف و کف و ظرفیت NUMERIC(38,18) را کنترل می‌کند.

[سرویس](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleService.java) زمان مرجع را پیش از دریافت ثبت می‌کند، زمان آینده یا خارج از مرز ساعت را رد می‌کند، کندل باز را کنار می‌گذارد و کندل بسته را بر اساس زمان شروع یکتا می‌کند. تکرار متعارض کندل بسته پیش از ذخیره باعث رد درخواست می‌شود. کندل باز پیش از مقایسه تکرار کنار گذاشته می‌شود.

## تصمیم‌های کلیدی طراحی

**اعتبارسنجی پیش از تراکنش نوشتن.** تماس شبکه و اعتبارسنجی خارج از تراکنش پایگاه داده انجام می‌شوند. [ذخیره‌ساز JDBC](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleStore.java) کندل‌های بسته را به ترتیب زمانی در یک تراکنش ثبت می‌کند تا ترتیب قفل نویسندگان هم‌زمان سازگار باشد. یکتایی صرافی، بازار، دوره و زمان شروع همراه ON CONFLICT DO NOTHING ثبت تکراری را بدون اثر مضاعف می‌کند. داده موجود حتی در صورت اصلاح بعدی منبع حفظ می‌شود؛ تعارض مقادیر بین درخواست‌های جداگانه تشخیص داده نمی‌شود.

**کنترل یکپارچگی در دامنه و پایگاه داده.** [مهاجرت V2](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V2__coinex_candle_integrity.sql) داده موجود را به CoinEx نسبت می‌دهد، یکتایی مبتنی بر صرافی و قیود OHLCV را اضافه می‌کند و داده نامعتبر قبلی را به‌جای اصلاح خاموش رد می‌کند. API خواندن فقط از پایگاه داده، آخرین پنجره درخواستی را به ترتیب صعودی زمان برمی‌گرداند.

**مرز واقعی توسعه‌پذیری.** قرارداد منبع دامنه را از HTTP جدا می‌کند، اما ذخیره و هماهنگی فعلی به CoinEx و کندل ساعتی وابسته‌اند. افزودن صرافی به تغییر پیاده‌سازی نیاز دارد، نه صرفاً تنظیمات.

## مدیریت شکست

پارامتر نامعتبر با 400، پاسخ نامعتبر یا خطای منبع با 502 و پایان مهلت منبع با 504 پاسخ داده می‌شود. تلاش مجدد خودکار وجود ندارد. دسته نامعتبر کندل بسته پیش از نوشتن رد می‌شود و شکست نوشتن باعث Rollback تراکنش می‌شود. پاسخ خالی موفق داده‌ای ثبت نمی‌کند. خلاصه دریافت، تعداد دریافت‌شده، بسته، ثبت‌شده، از قبل موجود و کندل باز کنارگذاشته‌شده را تفکیک می‌کند.

## شواهد و اعتبارسنجی

[تست‌های دامنه](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/test/java/com/rahim/core/candle/CandleTest.java)، [تست‌های آداپتور](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/test/java/com/rahim/ingest/coinex/CoinExCandleSourceTest.java) و [مجموعه تست یکپارچه‌سازی](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/test/java/com/rahim/candle/CandleFlowTest.java) عمومی‌اند. مجموعه یکپارچه‌سازی برای PostgreSQL Testcontainers و منبع شبیه‌سازی‌شده محلی طراحی شده است، نه CoinEx زنده.

[اجرای CI در ۶ دسامبر ۲۰۲۶](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712) چهار تست واحد موفق (دو دامنه و دو دریافت) داشت، اما راه‌اندازی تست یکپارچه‌سازی به دلیل شناسایی نشدن محیط معتبر Docker توسط Testcontainers شکست خورد. اعتبارسنجی کامل یکپارچه‌سازی، بررسی آرشیو اجرایی و Smoke Test محیط Compose در آن اجرا تکمیل نشدند. [گردش کار CI](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/.github/workflows/maven.yml) این مراحل را مستند می‌کند. اجرای مستقل مجدد یا بررسی صرافی زنده برای این مطالعه انجام نشده است.

## محدودیت‌ها

بک‌اند اولیه توسعه محلی است، نه محصول کامل تحلیل یا معامله. امتیازدهی، رتبه‌بندی، دریافت خودکار، صفحه‌بندی تاریخچه و صرافی‌های دیگر پیاده‌سازی نشده‌اند. API دریافت فاقد احراز هویت و محدودیت نرخ است؛ Health فقط دسترسی HTTP را بررسی می‌کند، نه آمادگی پایگاه داده. ادعایی درباره توان عملیاتی اندازه‌گیری‌شده، دسترس‌پذیری تولید یا عملکرد سرمایه‌گذاری مطرح نمی‌شود.
