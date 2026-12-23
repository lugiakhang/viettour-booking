'use client';

import { TourImage } from '@/components/tour-detail/TourImage';
import { useState } from 'react';
import type { TourDetail, TourScheduleOption } from '@/types/tour';

interface OrderSummarySidebarProps {
  tour: TourDetail;
  schedule: TourScheduleOption | undefined;
  adults: number;
  childrenCount: number;
  infants: number;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function OrderSummarySidebar({
  tour,
  schedule,
  adults,
  childrenCount,
  infants,
}: OrderSummarySidebarProps) {
  const [coupon, setCoupon] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');

  const adultUnit = schedule?.priceOverride ?? tour.price;
  const childUnit = Math.round(adultUnit * 0.7);
  const adultTotal = adults * adultUnit;
  const childTotal = childrenCount * childUnit;
  const grandTotal = Math.max(0, adultTotal + childTotal - discountAmount);

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (code === 'VIETTOUR100' || code === 'GIAM100K') {
      setDiscountAmount(100000);
      setCouponMessage('Áp dụng mã giảm 100.000đ thành công!');
    } else {
      setDiscountAmount(0);
      setCouponMessage('Mã giảm giá chưa hợp lệ (thử: VIETTOUR100)');
    }
  };

  return (
    <aside className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
      <div className="bg-gradient-to-r from-[#15355E] to-[#1A73C7] px-5 py-3 text-sm font-bold text-white">
        💼 Tóm tắt đơn hàng
      </div>

      <div className="p-5">
        <div className="relative h-36 overflow-hidden rounded-xl bg-slate-100">
          <TourImage
            src={tour.thumbnailUrl}
            alt={tour.name}
            fill
            sizes="340px"
            className="object-cover"
          />
        </div>

        <h3 className="mt-3 text-base font-bold text-[#15355E] [overflow-wrap:anywhere]">
          {tour.name.split('–')[0].trim()}
        </h3>
        <p className="mt-1 text-xs text-[#555555]">📍 {tour.location}</p>
        <p className="mt-1 text-xs text-[#777777]">
          <span className="text-[#F6A609]">★</span>{' '}
          <span className="font-bold text-[#333333]">{tour.rating}</span> (
          {tour.reviewCountLabel})
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-xs">
          <div>
            <p className="text-[#777777]">📅 Ngày khởi hành</p>
            <p className="mt-0.5 font-bold text-[#15355E]">
              {schedule?.label ?? 'Đang cập nhật'}
            </p>
          </div>
          <div>
            <p className="text-[#777777]">👥 Số lượng khách</p>
            <p className="mt-0.5 font-bold text-[#15355E]">
              {adults} người lớn
              {childrenCount > 0 ? `, ${childrenCount} trẻ em` : ''}
              {infants > 0 ? `, ${infants} em bé` : ''}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <h4 className="text-xs font-bold text-[#15355E]">🏷️ Chi tiết giá</h4>
          <div className="mt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[#555555]">
              <span>Người lớn (&gt;= 12 tuổi) × {adults}</span>
              <span className="font-semibold text-[#15355E]">
                {formatPrice(adultTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#555555]">
              <span>Trẻ em (2 – 11 tuổi) × {childrenCount}</span>
              <span className="font-semibold text-[#15355E]">
                {formatPrice(childTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#555555]">
              <span>Em bé (&lt; 2 tuổi) × {infants}</span>
              <span className="font-semibold text-[#15355E]">0đ</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-[#2E9E52]">
                <span>Giảm giá voucher</span>
                <span className="font-semibold">
                  -{formatPrice(discountAmount)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="text-xs font-bold text-[#15355E]">🎟️ Mã giảm giá</p>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Nhập mã giảm giá..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="shrink-0 rounded-lg bg-[#1A73C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#15355E]"
            >
              Áp dụng
            </button>
          </div>
          {couponMessage && (
            <p className="mt-1.5 text-[11px] text-[#555555]">
              {couponMessage}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFF7ED] px-4 py-3">
          <span className="text-sm font-bold text-[#15355E]">Tổng cộng</span>
          <span className="text-xl font-extrabold text-[#F97316]">
            {formatPrice(grandTotal)}
          </span>
        </div>
      </div>
    </aside>
  );
}
