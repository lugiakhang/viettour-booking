export function ContactInfoSidebar() {
  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#15355E] to-[#1A73C7] px-5 py-3.5 text-white">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-7H5v-1a7 7 0 0 1 14 0v1h-3v7h2a3 3 0 0 0 3-3v-5a9 9 0 0 0-9-9Z" />
        </svg>
        <h2 className="text-base font-bold">Thông tin liên hệ</h2>
      </div>

      <div className="space-y-4 p-5 text-xs">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1A73C7]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
            </svg>
          </span>
          <div>
            <p className="font-bold text-[#15355E]">Địa chỉ văn phòng</p>
            <p className="mt-0.5 text-[#555555]">
              Số 123 Nguyễn Văn Cừ, Quận 1, TP. Hồ Chí Minh, Việt Nam
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1A73C7]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
            </svg>
          </span>
          <div>
            <p className="font-bold text-[#15355E]">Hotline</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#1A73C7]">
              1900 1234{' '}
              <span className="text-xs font-normal text-[#777777]">
                (Hỗ trợ 24/7)
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1A73C7]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
            </svg>
          </span>
          <div>
            <p className="font-bold text-[#15355E]">Email</p>
            <p className="mt-0.5 font-semibold text-[#1A73C7]">
              info@viettour.vn
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1A73C7]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 11h-5v-2h3V6h2v7Z" />
            </svg>
          </span>
          <div>
            <p className="font-bold text-[#15355E]">Giờ làm việc</p>
            <p className="mt-0.5 text-[#555555]">
              Thứ 2 – Chủ nhật: 08:00 – 22:00
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <p className="font-bold text-[#15355E]">Kết nối với chúng tôi</p>
          <div className="mt-2.5 flex items-center gap-3">
            <a
              href="#facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-sm font-bold text-white"
            >
              f
            </a>
            <a
              href="#zalo"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0068FF] text-xs font-bold text-white"
            >
              Zalo
            </a>
            <a
              href="#instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-xs font-bold text-white"
            >
              IG
            </a>
            <a
              href="#youtube"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF0000] text-xs font-bold text-white"
            >
              ▶
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
          <iframe
            title="Bản đồ văn phòng VietTour"
            src="https://www.openstreetmap.org/export/embed.html?bbox=106.680%2C10.755%2C106.690%2C10.765&layer=mapnik&marker=10.760%2C106.685"
            className="h-44 w-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </aside>
  );
}
