'use client';

import Image from 'next/image';
import { useState } from 'react';
import { CreditCardIcon, CheckCircleIcon } from '../auth/icons';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export interface PaymentQrBankInfo {
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  content: string;
}

interface PaymentQrSectionProps {
  bookingCode: string;
  qrDataUrl: string;
  bankInfo: PaymentQrBankInfo;
}

export function PaymentQrSection({ bookingCode, qrDataUrl, bankInfo }: PaymentQrSectionProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const infoRows: { label: string; value: string }[] = [
    { label: 'bank', value: bankInfo.bankId },
    { label: 'account', value: bankInfo.accountNo },
    { label: 'name', value: bankInfo.accountName },
    { label: 'content', value: bankInfo.content },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#1A73C7]">
          <CreditCardIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-[#15355E]">Quét mã QR để chuyển khoản</h2>
          <p className="text-xs text-[#777777]">Hỗ trợ VietQR qua hầu hết các ứng dụng ngân hàng</p>
        </div>
      </div>

      <div className="mt-4 flex justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-5">
        <Image
          src={qrDataUrl}
          alt={`Mã QR chuyển khoản cho đơn ${bookingCode}`}
          width={220}
          height={220}
          unoptimized
          priority
          className="h-[220px] w-[220px] rounded-lg bg-white p-2"
        />
      </div>

      <div className="mt-4 space-y-2.5 rounded-xl bg-[#F8FAFC] p-4 text-sm">
        {[
          { label: 'Ngân hàng', key: 'bank', value: infoRows[0].value },
          { label: 'Số tài khoản', key: 'account', value: infoRows[1].value },
          { label: 'Chủ tài khoản', key: 'name', value: infoRows[2].value },
          { label: 'Nội dung chuyển khoản', key: 'content', value: infoRows[3].value },
          { label: 'Số tiền', key: 'amount', value: formatPrice(bankInfo.amount) },
        ].map((row) => (
          <div key={row.key} className="flex items-center justify-between gap-3">
            <span className="text-[#777777]">{row.label}</span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#15355E]">{row.value}</span>
              {row.key !== 'amount' && (
                <button
                  type="button"
                  onClick={() => handleCopy(row.key, row.value)}
                  className="rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-[#1A73C7] hover:bg-[#EAF4FF]"
                >
                  {copied === row.key ? 'Đã chép' : 'Sao chép'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#FFF3E0] px-3.5 py-2.5 text-xs text-[#B45309]">
        <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Vui lòng chuyển khoản đúng nội dung để hệ thống xác nhận nhanh hơn. Sau khi chuyển khoản, hãy tải ảnh biên
          lai lên ở khung &quot;Tải lên ảnh biên lai chuyển khoản&quot; để nhân viên duyệt đơn.
        </span>
      </div>
    </div>
  );
}
