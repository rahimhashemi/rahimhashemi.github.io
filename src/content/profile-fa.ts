import { professionalProfile } from './profile';
import type { Locale } from '../lib/i18n';
const persianProfile: typeof professionalProfile = {
  ...professionalProfile,
  name: 'رحیم هاشمی',
  role: 'مهندس بک‌اند جاوا',
  description: 'مهندس بک‌اند جاوا با تمرکز بر بانکداری دیجیتال، احراز هویت امن، APIهای واکنشی و یکپارچه‌سازی پایدار سرویس‌های مالی.',
  introduction: 'سامانه‌های بک‌اند امن و قابل اتکا برای بانکداری دیجیتال و خدمات مالی توسعه می‌دهم. تمرکز تخصصی من بر جاوا، Spring Boot، معماری واکنشی، یکپارچه‌سازی سرویس‌ها، احراز هویت و پایداری عملیاتی است.',
  domains: ['بانکداری دیجیتال', 'معماری بک‌اند', 'امنیت نرم‌افزار'],
  knowsAbout: ['Java', 'Spring Boot', 'بانکداری دیجیتال', 'سامانه‌های واکنشی', 'امنیت نرم‌افزار'],
  technicalToolkit: professionalProfile.technicalToolkit.map((area, index) => ({ ...area, title: ['بک‌اند و یکپارچه‌سازی', 'امنیت و سازگاری داده', 'پایداری و تحویل نرم‌افزار', 'داده و مدل‌سازی'][index] })),
  experienceAreas: [
    { ...professionalProfile.experienceAreas[0], label: 'فرایندهای مالی', title: 'بانکداری و یکپارچه‌سازی', description: 'APIهای بک‌اند، یکپارچه‌سازی پرداخت و فرایندهای توزیع‌شده با اعتبارسنجی و مدیریت خطای مشخص.', evidence: 'نمونه مستقل: جداسازی تامین‌کنندگان، نرمال‌سازی داده بازار و خواندن داده کش‌شده با توجه به تازگی آن.' },
    { ...professionalProfile.experienceAreas[1], label: 'امنیت و معماری', title: 'سرویس‌های امن و واکنشی', description: 'Java، Spring WebFlux و Reactor با توجه به احراز هویت امن، چرخه عمر نشست و سازگاری داده.', evidence: 'نمونه عمومی: چرخش توکن، نشست‌های قابل ابطال و احراز هویت چندعاملی مبتنی بر چالش.' },
    { ...professionalProfile.experienceAreas[2], label: 'پایداری و تحویل', title: 'پایداری عملیاتی', description: 'تست خودکار، فرایند استقرار، پایش سرویس و بررسی خطاهای یکپارچه‌سازی.', evidence: 'نمونه مستقل: نسخه‌بندی خوش‌بینانه، ثبت اتمیک تاریخچه و مدیریت صریح خطا.' },
  ],
  collaborationTopics: ['سامانه‌های بک‌اند Java و Spring', 'یکپارچه‌سازی APIهای مالی', 'احراز هویت و امنیت نرم‌افزار', 'معماری و پایداری'],
};
export function getProfile(locale: Locale) {
  return locale === 'fa' ? persianProfile : professionalProfile;
}
