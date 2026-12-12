'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

type LoadState = 'loading' | 'ready' | 'error';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface PaymentConfigResponse {
  bankBin: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}

const VIETQR_BANKS: { bin: string; name: string }[] = [
  { bin: '970436', name: 'Vietcombank' },
  { bin: '970415', name: 'VietinBank' },
  { bin: '970418', name: 'BIDV' },
  { bin: '970405', name: 'Agribank' },
  { bin: '970407', name: 'Techcombank' },
  { bin: '970422', name: 'MB Bank' },
  { bin: '970416', name: 'ACB' },
  { bin: '970432', name: 'VPBank' },
  { bin: '970423', name: 'TPBank' },
  { bin: '970403', name: 'Sacombank' },
  { bin: '970437', name: 'HDBank' },
  { bin: '970443', name: 'SHB' },
  { bin: '970431', name: 'Eximbank' },
  { bin: '970426', name: 'MSB' },
  { bin: '970448', name: 'OCB' },
  { bin: '970441', name: 'VIB' },
  { bin: '970449', name: 'LienVietPostBank' },
  { bin: '970429', name: 'SCB' },
];

const CUSTOM_OPTION = '__custom__';

export function PaymentConfigForm() {
  const [selectedBank, setSelectedBank] = useState(VIETQR_BANKS[0].bin);
  const [customBin, setCustomBin] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [accountName, setAccountName] = useState('');
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    apiFetch<PaymentConfigResponse>('/payment-config')
      .then((data) => {
        const known = VIETQR_BANKS.find((b) => b.bin === data.bankBin);
        if (known) {
          setSelectedBank(known.bin);
        } else {
          setSelectedBank(CUSTOM_OPTION);
          setCustomBin(data.bankBin);
        }
        setAccountNo(data.accountNo ?? '');
        setAccountName(data.accountName ?? '');
        setLoadState('ready');
      })
      .catch((err) => {
        setErrorMessage(err instanceof ApiError ? err.message : 'Không thể tải cấu hình thanh toán.');
        setLoadState('error');
      });
  }, []);

  const bankBin = selectedBank === CUSTOM_OPTION ? customBin.trim() : selectedBank;
  const bankName =
    selectedBank === CUSTOM_OPTION
      ? 'Ngân hàng khác'
      : VIETQR_BANKS.find((b) => b.bin === selectedBank)?.name ?? '';

  const handleSave = async () => {
    setSaveState('saving');
    setErrorMessage('');
    try {
      await apiFetch<PaymentConfigResponse>('/payment-config', {
        method: 'PATCH',
        body: { bankBin, bankName, accountNo, accountName },
      });
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Không thể lưu cấu hình thanh toán.');
      setSaveState('error');
    }
  };

  return (
    <div className="space-y-5">
      {loadState === 'loading' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải cấu hình thanh toán...
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FDEAEA] bg-[#FFF8F8] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2 1 21h22L12 2Zm0 6a1.1 1.1 0 0 1 1.1 1.1v5a1.1 1.1 0 1 1-2.2 0v-5A1.1 1.1 0 0 1 12 8Zm0 8.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
          </svg>
          {errorMessage}
        </div>
      )}

      {loadState !== 'loading' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-[#15355E]">Tài khoản nhận thanh toán (VietQR)</h2>
          <p className="mt-1 text-xs text-[#777777]">
            Thông tin này dùng để tạo mã QR chuyển khoản thật khi khách hàng thanh toán đơn đặt tour.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#15355E]">Ngân hàng</label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
              >
                {VIETQR_BANKS.map((b) => (
                  <option key={b.bin} value={b.bin}>
                    {b.name}
                  </option>
                ))}
                <option value={CUSTOM_OPTION}>Ngân hàng khác (nhập mã BIN)</option>
              </select>
            </div>

            {selectedBank === CUSTOM_OPTION && (
              <div>
                <label className="block text-xs font-bold text-[#15355E]">Mã BIN ngân hàng</label>
                <input
                  type="text"
                  value={customBin}
                  onChange={(e) => setCustomBin(e.target.value)}
                  placeholder="VD: 970436"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#15355E]">Số tài khoản</label>
              <input
                type="text"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                placeholder="VD: 0123456789"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#15355E]">Tên chủ tài khoản</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                placeholder="VD: NGUYEN VAN A"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {saveState === 'saved' && (
              <span className="text-xs font-bold text-[#2E9E52]">Đã lưu thành công</span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saveState === 'saving' || !bankBin || !accountNo || !accountName}
              className="rounded-xl bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:opacity-60"
            >
              {saveState === 'saving' ? 'Đang lưu...' : 'Lưu cấu hình'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
