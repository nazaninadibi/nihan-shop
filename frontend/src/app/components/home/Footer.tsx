
const socialLinks = [
  {
    name: "اینستاگرام",
    label: "@nihan",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "تلگرام",
    label: "Nihan",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="m21 4-3.2 16-6.1-4.5-3.2 2.8.6-5.8L19 6.1 7.8 11.8 3 10.1 21 4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "واتساپ",
    label: "پیام به نیهان",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M20 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.4A8.4 8.4 0 1 1 20 11.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 8.2c.4-.5.8-.3 1-.1l1 1.5c.2.3.1.6-.2.9l-.5.5c.6 1.1 1.5 2 2.6 2.6l.5-.5c.3-.3.6-.4.9-.2l1.5 1c.3.2.4.6.1 1-.4.6-1.1.9-1.8.8-2.9-.5-5.8-3.4-6.3-6.3-.1-.7.2-1.4.8-1.8Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

const footerLinks = [
  { label: "صفحه اصلی", href: "#home" },
  { label: "همه محصولات", href: "#products" },
  { label: "انتخاب محبوب", href: "#popular" },
  { label: "الهام از استایل‌ها", href: "#style-inspiration" },
];

export default function Footer() {
  return (
    <footer
      id="contact"
      dir="rtl"
      className="relative overflow-hidden bg-[#263629] px-5 pb-6 pt-14 text-[#f5f0e7] sm:px-8 sm:pt-16"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#71845d]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#d7d09f]/[0.06] blur-3xl" />

      <div className="relative mx-auto max-w-[1300px]">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:gap-16">
          {/* معرفی برند */}
          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-2 text-3xl font-black tracking-[0.16em] text-white"
            >
              NIHAN
              <span className="text-[#d7d09f]">.</span>
            </a>

            <h2 className="mt-7 text-lg font-black text-[#e9dfaa]">
              داستان نیهان
            </h2>

            <p className="mt-4 max-w-md text-sm leading-8 text-white/65">
              نیهان با نگاهی به زیبایی در سادگی شکل گرفته است.
              ما باور داریم استایل هر فرد، بخشی از شخصیت و داستان
              اوست. همراه ما باش تا انتخاب‌هایی خاص و ماندگار
              برای سبک شخصی خودت پیدا کنی.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  aria-label={social.name}
                  title={social.name}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#e9dfaa] transition hover:-translate-y-1 hover:border-[#d7d09f]/40 hover:bg-[#71845d]/20 hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* لینک‌های دسترسی */}
          <div>
            <h3 className="text-base font-black text-[#e9dfaa]">
              دسترسی سریع
            </h3>

            <div className="mt-6 flex flex-col gap-4">
              {footerLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="w-fit text-sm text-white/65 transition hover:translate-x-[-3px] hover:text-[#e9dfaa]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* ارتباط با ما */}
          <div>
            <h3 className="text-base font-black text-[#e9dfaa]">
              ارتباط با نیهان
            </h3>

            <p className="mt-4 text-sm leading-7 text-white/60">
              برای پرسش، راهنمایی خرید و دریافت اطلاعات بیشتر
              می‌تونی از راه‌های ارتباطی زیر با ما در تماس باشی.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-[#e9dfaa]">
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                    <path
                      d="M4 6h16v12H4z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m4 7 8 6 8-6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <div>
                  <p className="text-xs text-white/45">شماره تماس</p>
                  <p dir="ltr" className="mt-1 text-sm font-bold text-white/80">
                    09XX XXX XXXX
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] text-[#e9dfaa]">
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                    <path
                      d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <circle cx="12" cy="9" r="2.3" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs text-white/45">آدرس</p>
                  <p className="mt-1 text-sm font-bold text-white/80">
                    اطلاعات آدرس به‌زودی
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* نوار پایانی */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-right">
          <p className="text-xs leading-6 text-white/45">
            © تمامی حقوق برای فروشگاه نیهان محفوظ است.
          </p>

          <p className="text-xs font-semibold tracking-[0.15em] text-[#d7d09f]">
            YOUR STYLE, YOUR SIGNATURE.
          </p>
        </div>
      </div>
    </footer>
  );
}
