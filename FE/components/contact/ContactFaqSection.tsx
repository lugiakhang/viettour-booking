'use client';

import { useState } from 'react';

const FAQS = [
  {
    id: 'faq-1',
    question: 'Làm thế nào để đặt tour?',
    answer:
      'Bạn chọn tour mong muốn, chọn ngày khởi hành và số lượng khách, sau đó điền thông tin hành khách và chuyển khoản theo mã QR hệ thống tạo.',
  },
  {
    id: 'faq-2',
    question: 'Có hỗ trợ tư vấn trước khi đặt tour không?',
    answer:
      'Có. Bạn có thể gọi hotline 1900 1234 (08:00 – 22:00) hoặc gửi tin nhắn qua form liên hệ để được tư vấn miễn phí.',
  },
  {
    id: 'faq-3',
    question: 'Chính sách hoàn hủy tour như thế nào?',
    answer:
      'Khách hàng hủy trước ngày khởi hành từ 7 ngày trở lên được hỗ trợ hoàn hoặc bảo lưu sang lịch khởi hành khác theo quy định của từng tour.',
  },
  {
    id: 'faq-4',
    question: 'Thanh toán có an toàn không?',
    answer:
      'Hệ thống hỗ trợ chuyển khoản ngân hàng qua mã QR kèm biên lai đối soát trực tiếp bởi nhân viên VietTour.',
  },
];

export function ContactFaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pb-6 pt-10 sm:px-8 lg:px-12">
      <div className="text-center">
        <div className="flex items-center justify-center gap-4">
          <span className="hidden h-px w-24 bg-[#F6A609]/60 sm:block" />
          <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
            Câu hỏi thường gặp
          </h2>
          <span className="hidden h-px w-24 bg-[#F6A609]/60 sm:block" />
        </div>
        <p className="mt-1 text-xs text-[#777777]">
          Những câu hỏi phổ biến về dịch vụ của chúng tôi
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {FAQS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A73C7] text-xs font-bold text-white">
                    ?
                  </span>
                  <span className="text-xs font-bold text-[#15355E] sm:text-sm">
                    {item.question}
                  </span>
                </div>
                <span className="text-sm font-bold text-[#555555]">
                  {isOpen ? '⌃' : '⌄'}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-[#555555]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
