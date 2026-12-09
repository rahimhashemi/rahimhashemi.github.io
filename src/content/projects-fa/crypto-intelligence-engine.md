---
summary: "زیرساخت بک‌اند جاوا برای جمع‌آوری، اعتبارسنجی و ذخیره داده بازار رمزارز."
status: "مرحله اولیه"
focus: "دریافت و ذخیره داده بازار"
flow: ["کندل ساعتی CoinEx","اعتبارسنجی و نرمال‌سازی","ذخیره بدون اثر مضاعف","بازیابی REST"]
highlight: "اعتبارسنجی کل پاسخ پیش از ذخیره مشاهدات."
gallery: []
---

## مسئله

ایجاد زیرساخت قابل اعتماد مشاهدات بازار رمزارز پیش از افزودن تحلیل. پاسخ صرافی ممکن است شامل کندل باز، داده تکراری متعارض، زمان نامعتبر یا اعداد اعشاری خارج از ظرفیت ذخیره‌سازی باشد. دریافت تکراری و هم‌زمان نباید تاریخچه را بدون اطلاع بازنویسی کند.

## معماری و مسئولیت اجزا

[پروژه والد Maven](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/pom.xml) سه ماژول Java 21 بر پایه Spring Boot 3.5.7 تعریف می‌کند:

- **core:** [مدل دامنه Candle](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/Candle.java) و [قرارداد CandleSource](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/CandleSource.java) بدون وابستگی اجرایی به Spring یا ذخیره‌سازی.
- **ingest:** [آداپتور HTTP صرافی CoinEx](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/main/java/com/rahim/ingest/coinex/CoinExCandleSource.java) که پاسخ منبع را به مقادیر دامنه تبدیل می‌کند.
- **api:** [مسیرهای REST](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/rest/CandleController.java)، [هماهنگی دریافت](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleService.java)، [ذخیره‌سازی JDBC](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleStore.java)، Flyway و اتصال اجزای برنامه. تنها ماژول قابل استقرار Spring Boot است.

پیاده‌سازی فعلی از Spring MVC، Java HttpClient همگام و JdbcTemplate استفاده می‌کند، نه پردازش واکنشی. قرارداد منبع، دریافت را از هماهنگی جدا می‌کند، اما سرویس هنوز خطاهای مختص CoinEx را مدیریت می‌کند و صرافی و بازه در لایه ذخیره‌سازی ثابت‌اند. افزودن صرافی و بازه جدید نیازمند تغییر پیاده‌سازی است، نه فقط تنظیمات.

## رویکرد مهندسی

مسیر دریافت دستی، شناسه نرمال‌شده بازار، فقط بازه یک‌ساعته و تعداد ۱ تا ۱۰۰۰ را می‌پذیرد. آداپتور وضعیت HTTP و کسب‌وکار، ساختار و اندازه پاسخ، هویت بازار، زمان صحیح مثبت بر حسب میلی‌ثانیه و رشته‌های اعشاری را کنترل می‌کند. دامنه با BigDecimal، قیمت‌های مثبت OHLC، حجم نامنفی، حدود سقف و کف و ظرفیت NUMERIC(38,18) (۲۰ رقم صحیح و ۱۸ رقم اعشاری) را اعتبارسنجی می‌کند.

سرویس پیش از دریافت، زمان مرجع UTC را ثبت می‌کند. زمان آینده یا خارج از مرز ساعت را رد می‌کند، کندل باز را کنار می‌گذارد و کندل بسته را بر اساس زمان شروع یکتا می‌کند. کندل‌های بسته تکراری متعارض در همان پاسخ باعث شکست درخواست می‌شوند؛ مقادیر عددی برابر با تعداد ارقام اعشاری متفاوت معادل‌اند. کندل باز پیش از مقایسه داده تکراری کنار گذاشته می‌شود. تمام داده پذیرفته‌شده پیش از نوشتن در پایگاه داده اعتبارسنجی می‌شود.

نتیجه دریافت، تعداد ردیف دریافتی، کندل بسته متمایز، ردیف درج‌شده، ردیف موجود و کندل باز کنارگذاشته‌شده را تفکیک می‌کند. مسیر خواندن فقط از PostgreSQL آخرین پنجره محدود داده را انتخاب می‌کند و با ترتیب زمانی صعودی برمی‌گرداند؛ با صرافی تماس نمی‌گیرد.

## تصمیم‌های کلیدی طراحی

**یکپارچگی داده در دامنه و پایگاه داده.** [مهاجرت Flyway V1](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V1__init.sql) جدول کندل و Snapshot امتیاز را ایجاد می‌کند. [مهاجرت Flyway V2](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V2__coinex_candle_integrity.sql) کندل‌های موجود را به CoinEx نسبت می‌دهد، یکتایی شامل صرافی و قیود OHLC و حجم را اضافه می‌کند، مقدار عددی NaN را رد می‌کند و ایندکس قبلی زائد را حذف می‌کند. داده نامعتبر موجود ممکن است مهاجرت را متوقف کند؛ طرح پایگاه داده آن را بی‌صدا اصلاح نمی‌کند. جدول امتیاز زیرساخت اولیه است، نه قابلیت امتیازدهی پیاده‌سازی‌شده.

**جداسازی تماس شبکه از تراکنش نوشتن.** دریافت و اعتبارسنجی پیش از فراخوانی ذخیره‌سازی تراکنشی تمام می‌شوند. کندل‌های بسته به ترتیب زمانی درج می‌شوند تا نویسندگان هم‌زمان ترتیب قفل یکسانی داشته باشند. یکتایی PostgreSQL بر اساس صرافی، بازار، بازه و زمان شروع همراه ON CONFLICT DO NOTHING باعث درج بدون اثر مضاعف بر اساس کلید در درخواست‌های تکراری و هم‌زمان می‌شود. خطای پایگاه داده کل دسته را Rollback می‌کند. کندل بسته موجود تغییرناپذیر است؛ حتی اصلاح بعدی منبع برای کلید موجود نادیده گرفته می‌شود، نه تطبیق و اصلاح.

**قرارداد کوچک و صریح به‌جای انتزاع زودهنگام.** پیاده‌سازی فعلی فقط دریافت ساعتی از یک منبع است. زمان‌بند، صف، موتور امتیازدهی یا زیرساخت واکنشی پیش از پیاده‌سازی نیازهای آن‌ها اضافه نشده‌اند. هزینه این انتخاب، پردازش همگام درخواست و نبود پوشش خودکار تاریخچه است.

## مدیریت شکست

[مدیریت خطای REST](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/rest/CandleErrorHandler.java) ورودی نامعتبر را به 400، خطای HTTP یا کسب‌وکار یا اعتبارسنجی منبع را به 502 و پایان مهلت منبع را به 504 تبدیل می‌کند. [تنظیمات HTTP](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleConfiguration.java) از مهلت محدود قابل تنظیم (پیش‌فرض ۵ ثانیه، مثبت و حداکثر ۳۰ ثانیه) استفاده می‌کند و Redirect را غیرفعال می‌کند. تلاش مجدد خودکار پیاده‌سازی نشده است.

کندل نامعتبر بعدی نمی‌تواند باعث ذخیره ناقص کندل معتبر قبلی شود. پاسخ خالی موفق چیزی درج نمی‌کند. دریافت تکراری ردیف موجود را حفظ می‌کند؛ دریافت هم‌زمان به قید پایگاه داده متکی است، نه فقط بررسی تکرار در برنامه. مسیر خواندن در نبود مشاهده، فهرست خالی برمی‌گرداند.

## شواهد و اعتبارسنجی

نسخه سورس بررسی‌شده `94ddb372d900` است. [تست‌های دامنه](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/test/java/com/rahim/core/candle/CandleTest.java) اعشار دقیق، حجم صفر و مقادیر نامعتبر را پوشش می‌دهند. [تست‌های آداپتور](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/test/java/com/rahim/ingest/coinex/CoinExCandleSourceTest.java) خطای HTTP، پایان مهلت و ورودی نامعتبر را پوشش می‌دهند. [تست‌های یکپارچه‌سازی API](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/test/java/com/rahim/candle/CandleFlowTest.java) با Testcontainers PostgreSQL 16.6، سرور محلی شبیه‌ساز CoinEx و ساعت ثابت، دریافت و خواندن، دریافت تکراری و هم‌زمان، کندل باز، پاسخ نامعتبر، قیود پایگاه داده و Rollback تراکنش را بررسی می‌کنند.

- [CI در ۱۴ اکتبر ۲۰۲۶](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/38627115331/job/116068962524): هر ۱۱ تست موفق (۲ دامنه، ۲ دریافت، ۷ یکپارچه‌سازی API)، بدون شکست، خطا یا تست اجرا‌نشده. بررسی آرشیو اجرایی، راه‌اندازی Docker Compose، کنترل HTTP/OpenAPI/Swagger و هر دو مهاجرت Flyway موفق بودند.
- [CI در ۶ دسامبر ۲۰۲۶](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712): هر ۴ تست دامنه و دریافت موفق بودند، اما راه‌اندازی تست یکپارچه‌سازی API شکست خورد؛ کلاینت Docker نسخه API 1.32 درخواست کرد، در حالی که محیط اجرا حداقل 1.40 نیاز داشت. مراحل Compose و بررسی مهاجرت اجرا نشدند. آخرین CI بررسی‌شده ناموفق بود؛ موفقیت تاریخی به معنی موفقیت فعلی نیست. [مقایسه نسخه‌ها](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/compare/9c8ab812ac40b482cf5f0c0377ee62d7cac94f9d...94ddb372d9000f044b0ac68b9b31b3eee8f1922d) نشان می‌دهد فقط README بین این نسخه‌ها تغییر کرده است.

دستورهای بازتولید در [README نسخه مشخص](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/README.md) آمده‌اند؛ [گردش کار CI](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/.github/workflows/maven.yml) اعتبارسنجی Maven را پیش از ساخت کانتینر اجرا می‌کند. با JDK 21، Maven و محیط Docker سازگار، دستور `mvn -B -ntp clean verify` را در ریشه مخزن اجرا کنید. تست‌ها از نمونه‌های محلی استفاده می‌کنند، نه دسترسی زنده صرافی. برای این Case Study تست جدید اجرا نشده و مخزن اصلی اصلاح نشده است.

## محدودیت‌ها

این بک‌اند اولیه برای توسعه محلی است، نه محصول عملیاتی تحلیل یا معامله. امتیازدهی، رتبه‌بندی، دریافت خودکار، صفحه‌بندی تاریخچه، بازه‌های دیگر و صرافی‌های دیگر پیاده‌سازی نشده‌اند. فرایند رفع شکاف تاریخچه یا اصلاح داده منبع وجود ندارد. مسیر دریافت دستی احراز هویت یا محدودکننده نرخ ندارد؛ [تنظیمات Compose](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/docker-compose.yml) پورت‌ها را به Loopback محدود می‌کند. مسیر سلامت، دسترسی HTTP را گزارش می‌کند، نه آمادگی مستمر پایگاه داده. سازگاری زنده صرافی، توان عملیاتی، کامل بودن تاریخچه و قابلیت اطمینان عملیاتی مستقلاً تایید نشده‌اند. رفع ناسازگاری Docker/Testcontainers و اجرای کامل CI پیش‌نیاز ادعای اعتبارسنجی تازه است.
