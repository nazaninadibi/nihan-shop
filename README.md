# Nihan Shop | فروشگاه اینترنتی نیهان

**Nihan Shop** is a full-stack online fashion store with a Persian, right-to-left (RTL) user interface, designed to provide a simple, modern, and user-friendly online shopping experience.

فروشگاه اینترنتی پوشاک Nihan یک پروژه فول‌استک با رابط کاربری فارسی و راست‌به‌چپ (RTL) است که با هدف ایجاد تجربه‌ای ساده، زیبا و کاربردی برای خرید آنلاین پوشاک توسعه داده شده است.

**Developer:** nazaninadibi  
**Repository:** nihan-shop  
**Status:** In Development

---

## معرفی پروژه | About

Nihan is an online fashion store that provides features such as product browsing, categories, shopping cart, favorites, user accounts, and order placement.

Nihan یک فروشگاه اینترنتی پوشاک است که امکاناتی مانند مشاهده محصولات، دسته‌بندی‌ها، سبد خرید، علاقه‌مندی‌ها، حساب کاربری و ثبت سفارش را فراهم می‌کند.

This project is developed using a separate frontend and backend architecture.

این پروژه با معماری جداگانه فرانت‌اند و بک‌اند توسعه داده شده است.

## تکنولوژی‌های استفاده‌شده | Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT
- Pillow
- SQLite (Development)

## امکانات فعلی پروژه | Features

- صفحه اصلی فروشگاه | Store homepage
- نمایش محصولات و جزئیات آن‌ها | Product listing and details
- دسته‌بندی محصولات | Product categories
- نمایش محصولات تخفیف‌دار | Discounted products
- سبد خرید | Shopping cart
- افزودن و حذف محصولات از علاقه‌مندی‌ها | Favorites management
- نمایش قیمت و تخفیف محصولات | Product pricing and discounts
- ثبت‌نام و ورود کاربران | User registration and login
- احراز هویت با کد یک‌بارمصرف (OTP) | OTP-based authentication
- مدیریت آدرس‌های کاربران | User address management
- ثبت و مشاهده سفارش‌ها | Order placement and order viewing
- بخش دیدگاه‌های محصولات | Product reviews
- بخش گفت‌وگو و مکالمه‌ها | Chat and conversations
- بخش تماس با ما | Contact section
- پنل مدیریت Django | Django Admin panel

## ساختار پروژه | Project Structure

```text
nihan-shop/
├── backend/
│   ├── accounts/
│   ├── cart/
│   ├── chat/
│   ├── config/
│   ├── contact/
│   ├── inventory/
│   ├── orders/
│   ├── products/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── next.config.ts
│
└── README.md
```

The project is organized into two main parts:

- `backend`: Handles APIs, business logic, authentication, products, orders, and other server-side operations.
- `frontend`: Contains the user interface and shopping experience.

ساختار پروژه به دو بخش اصلی تقسیم شده است:

- `backend`: شامل APIها، منطق برنامه، احراز هویت، محصولات، سفارش‌ها و سایر بخش‌های سمت سرور.
- `frontend`: شامل رابط کاربری و صفحات فروشگاه.

## راه‌اندازی پروژه | Installation & Setup

### پیش‌نیازها | Requirements

- Python
- Node.js
- npm
- Git

### اجرای Backend

```bash
cd backend
python -m venv venv
.\\venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### اجرای Frontend

در یک ترمینال جداگانه:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on port `3000` and the backend runs on port `8000` by default.

فرانت‌اند به‌صورت پیش‌فرض روی پورت 3000 و بک‌اند روی پورت 8000 اجرا می‌شود.

Local environment files should be configured according to the project settings. Sensitive configuration values must not be committed to GitHub.

برای تنظیم آدرس API و سایر تنظیمات محیطی، فایل‌های محیطی محلی باید مطابق تنظیمات پروژه ساخته شوند. فایل‌های حاوی اطلاعات محرمانه نباید در GitHub قرار بگیرند.

## تست و بررسی کیفیت | Testing & Code Quality

- **Backend:** Django system checks and automated tests.
- **Frontend:** ESLint, TypeScript type checking, and production build.
- **Latest results:** All 6 Django tests passed. ESLint, TypeScript validation, and the frontend production build also completed successfully.

- **بک‌اند:** بررسی‌های سیستمی Django و تست‌های خودکار.
- **فرانت‌اند:** بررسی ESLint، اعتبارسنجی TypeScript و ساخت نسخه Production.
- **آخرین نتایج:** هر ۶ تست Django موفق شدند و بررسی‌های ESLint، TypeScript و Build فرانت‌اند نیز بدون خطا انجام شدند.

## محدودیت‌ها و کارهای باقی‌مانده | Current Limitations

The project is still under development. The following items require further implementation or production configuration before deployment:

پروژه هنوز در مرحله توسعه است و برای انتشار عملیاتی به تکمیل و بررسی موارد زیر نیاز دارد:

1. اتصال درگاه پرداخت واقعی؛ در حال حاضر مسیر پرداخت آزمایشی (Mock) وجود دارد.  
   Real payment gateway integration; the current payment flow is a mock implementation.
2. تنظیم SMTP یا سرویس ایمیل واقعی برای ارسال کدهای OTP.  
   Production SMTP or email service configuration for OTP delivery.
3. آماده‌سازی PostgreSQL برای محیط عملیاتی به‌جای SQLite توسعه.  
   PostgreSQL setup for production instead of the development SQLite database.
4. تکمیل تنظیمات امنیتی Production مانند HTTPS، کوکی‌های امن و غیرفعال‌سازی DEBUG.  
   Production security configuration, including HTTPS, secure cookies, and disabling DEBUG.
5. تعیین راهکار ذخیره‌سازی و پشتیبان‌گیری فایل‌های رسانه‌ای.  
   Media storage and backup strategy.
6. تکمیل تست‌های خودکار و تست یکپارچه سناریوهای خرید.  
   Expanded automated tests and end-to-end shopping flow tests.
7. آماده‌سازی فرایند استقرار و مانیتورینگ.  
   Deployment and monitoring setup.

## برنامه توسعه آینده | Roadmap

- اتصال به درگاه پرداخت واقعی | Real payment gateway integration
- راه‌اندازی ایمیل واقعی | Production email service
- بهبود سیستم مدیریت سفارش‌ها | Order management improvements
- توسعه امکانات مدیریت موجودی | Inventory management improvements
- تکمیل تست‌های خودکار | Expanded automated testing
- بهبود امنیت و عملکرد | Security and performance improvements
- آماده‌سازی نسخه Production | Production readiness
- توسعه امکانات جدید فروشگاه | New store features

## امنیت | Security

اطلاعات محرمانه مانند رمزها، کلیدهای API، توکن‌ها، اطلاعات اتصال دیتابیس و فایل‌های محیطی نباید در مخزن Git قرار بگیرند.

Sensitive information such as passwords, API keys, tokens, database credentials, and environment files must not be committed to the Git repository.

فایل‌های دیتابیس محلی، اطلاعات شخصی کاربران، فایل‌های پشتیبان و فایل‌های آپلودشده نیز باید از مخزن کد خارج نگه داشته شوند.

Local database files, personal user data, backups, and uploaded media should also be excluded from version control.

تنظیمات امنیتی محیط Production باید پیش از استقرار بررسی شوند. درج این توضیحات به معنی انجام ممیزی کامل امنیتی پروژه نیست.

Production security settings should be reviewed before deployment. This section does not imply that a complete security audit has been performed.

## سازنده | Developer

**Developed by nazaninadibi**

Nihan Shop — An Online Fashion Store.
