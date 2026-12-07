import Image from 'next/image';
import Link from 'next/link';
import { UPCOMING_SCHEDULES } from '@/data/home-mock';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function UpcomingSchedules() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF7E6] text-[#F6A609]">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
            </svg>
          </span>
          <div>
            <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
              Lịch khởi hành sắp tới
            </h2>
            <p className="text-sm text-[#777777]">
              Đặt tour ngay, giữ chỗ đẹp nhất!
            </p>
          </div>
        </div>

        <Link
          href="/tours"
          className="text-sm font-semibold text-[#1A73C7] transition-colors hover:text-[#15355E]"
        >
          Xem thêm lịch →
        </Link>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-bold uppercase text-[#555555]">
            <tr>
              <th className="px-5 py-3.5">Tour du lịch</th>
              <th className="px-4 py-3.5">Ngày khởi hành</th>
              <th className="px-4 py-3.5">Số chỗ còn lại</th>
              <th className="px-4 py-3.5">Giá tour</th>
              <th className="px-5 py-3.5 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {UPCOMING_SCHEDULES.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.tourName}
                      width={56}
                      height={40}
                      className="h-10 w-14 rounded-md object-cover"
                    />
                    <span className="font-semibold text-[#15355E]">
                      {item.tourName}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[#555555]">
                  <span className="inline-flex items-center gap-1.5">
                    <span>📅</span>
                    <span>{item.departureDate}</span>
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-block rounded-full bg-[#E8F7EC] px-3 py-1 text-xs font-semibold text-[#2E9E52]">
                    Còn {item.availableSeats} chỗ
                  </span>
                </td>
                <td className="px-4 py-3.5 font-bold text-[#F97316]">
                  {formatPrice(item.price)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link
                    href={`/tours/${item.tourId}/book?scheduleId=${item.id}`}
                    className="inline-block rounded-lg bg-[#F97316] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ea660c]"
                  >
                    Đặt ngay
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
