const REASONS = [
  {
    title: 'Uy tín hàng đầu',
    description: 'Hàng triệu khách hàng tin tưởng',
    icon: (
      <svg className="h-6 w-6 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1 14-3.5-3.5 1.41-1.41L11 13.17l4.59-4.58L17 10l-6 6Z" />
      </svg>
    ),
  },
  {
    title: 'Giá tốt nhất',
    description: 'Nhiều ưu đãi hấp dẫn',
    icon: (
      <svg className="h-6 w-6 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.41 11.58 12.41 2.58A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .59 1.42l9 9a2 2 0 0 0 2.82 0l7-7a2 2 0 0 0 0-2.84ZM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8Z" />
      </svg>
    ),
  },
  {
    title: 'Hỗ trợ 24/7',
    description: 'Luôn đồng hành cùng bạn',
    icon: (
      <svg className="h-6 w-6 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-7H5v-1a7 7 0 0 1 14 0v1h-3v7h2a3 3 0 0 0 3-3v-5a9 9 0 0 0-9-9Z" />
      </svg>
    ),
  },
  {
    title: 'Lịch khởi hành linh hoạt',
    description: 'Đa dạng lựa chọn',
    icon: (
      <svg className="h-6 w-6 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
      </svg>
    ),
  },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="flex items-center justify-center gap-4">
        <span className="hidden h-px w-24 bg-slate-200 sm:block" />
        <h2 className="text-center text-xl font-bold text-[#15355E] sm:text-2xl">
          Vì sao chọn chúng tôi?
        </h2>
        <span className="hidden h-px w-24 bg-slate-200 sm:block" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {REASONS.map((reason) => (
          <div
            key={reason.title}
            className="flex items-center gap-4 rounded-xl border border-slate-100 bg-[#F4F8FD] px-5 py-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
              {reason.icon}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#15355E]">
                {reason.title}
              </h3>
              <p className="text-xs text-[#555555]">{reason.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
