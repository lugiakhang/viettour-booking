'use client';

import { useEffect, useRef, useState } from 'react';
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
const DEFAULT_CUSTOM_BANK_NAME = 'Ngân hàng khác';

type FieldKey = 'bankBin' | 'bankName' | 'accountNo' | 'accountName';
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Luật trùng với BE (UpdatePaymentConfigDto). */
function validatePayment(v: Record<FieldKey, string>): FieldErrors {
  const errors: FieldErrors = {};
  if (!/^\d{6}$/.test(v.bankBin.trim())) errors.bankBin = 'Mã BIN ngân hàng gồm 6 chữ số';
  const bankName = v.bankName.trim();
  if (!bankName) errors.bankName = 'Tên ngân hàng không được để trống';
  else if (bankName.length > 100) errors.bankName = 'Tên ngân hàng không quá 100 ký tự';
  if (!/^\d{6,19}$/.test(v.accountNo.trim())) errors.accountNo = 'Số tài khoản gồm 6–19 chữ số';
  const accountName = v.accountName.trim();
  if (!accountName) errors.accountName = 'Tên chủ tài khoản không được để trống';
  else if (accountName.length > 100) errors.accountName = 'Tên chủ tài khoản không quá 100 ký tự';
  return errors;
}

function fieldOfServerMessage(message: string): FieldKey | null {
  if (message.startsWith('Mã BIN')) return 'bankBin';
  if (message.startsWith('Tên ngân hàng')) return 'bankName';
  if (message.startsWith('Số tài khoản')) return 'accountNo';
  if (message.startsWith('Tên chủ tài khoản')) return 'accountName';
  return null;
}

function buildQrPreviewUrl(config: PaymentConfigResponse) {
  return (
    `https://img.vietqr.io/image/${encodeURIComponent(config.bankBin)}-${encodeURIComponent(config.accountNo)}-qr_only.png` +
    `?accountName=${encodeURIComponent(config.accountName)}`
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 break-words text-[11px] font-semibold text-[#D6372F]">
      {message}
    </p>
  );
}

export function PaymentConfigForm() {
  const [selectedBank, setSelectedBank] = useState(VIETQR_BANKS[0].bin);
  const [customBin, setCustomBin] = useState('');
  const [customBankName, setCustomBankName] = useState(DEFAULT_CUSTOM_BANK_NAME);
  const [accountNo, setAccountNo] = useState('');
  const [accountName, setAccountName] = useState('');
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [savedConfig, setSavedConfig] = useState<PaymentConfigResponse | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    apiFetch<PaymentConfigResponse>('/payment-config')
      .then((data) => {
        const known = VIETQR_BANKS.find((b) => b.bin === data.bankBin);
        if (known) {
          setSelectedBank(known.bin);
        } else {
          setSelectedBank(CUSTOM_OPTION);
          setCustomBin(data.bankBin);
          setCustomBankName(data.bankName || DEFAULT_CUSTOM_BANK_NAME);
        }
        setAccountNo(data.accountNo ?? '');
        setAccountName(data.accountName ?? '');
        setSavedConfig(data);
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
      ? customBankName.trim()
      : VIETQR_BANKS.find((b) => b.bin === selectedBank)?.name ?? '';

  const clearField = (key: FieldKey) => {
    setSaveState((prev) => (prev === 'saved' ? 'idle' : prev));
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSave = async () => {
    if (savingRef.current) return;
    setErrorMessage('');
    const errors = validatePayment({ bankBin, bankName, accountNo, accountName });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSaveState('error');
      return;
    }
    savingRef.current = true;
    setSaveState('saving');
    try {
      const saved = await apiFetch<PaymentConfigResponse>('/payment-config', {
        method: 'PATCH',
        body: {
          bankBin,
          bankName,
          accountNo: accountNo.trim(),
          accountName: accountName.trim(),
        },
      });
      setSavedConfig(saved);
      setQrFailed(false);
      setSaveState('saved');
      setTimeout(() => setSaveState((prev) => (prev === 'saved' ? 'idle' : prev)), 2500);
    } catch (err) {
      const text = err instanceof ApiError ? err.message : 'Không thể lưu cấu hình thanh toán.';
      const field = err instanceof ApiError && err.statusCode === 400 ? fieldOfServerMessage(text) : null;
      if (field) setFieldErrors({ [field]: text });
      else setErrorMessage(text);
      setSaveState('error');
    } finally {
      savingRef.current = false;
    }
  };

  const inputClass = (key: FieldKey) =>
    `mt-1.5 w-full rounded-lg border px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7] ${
      fieldErrors[key] ? 'border-[#D6372F]' : 'border-slate-300'
    }`;

  return (
    <div className="space-y-5">
      {loadState === 'loading' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải cấu hình thanh toán...
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="flex items-center gap-2 break-words rounded-xl border border-[#FDEAEA] bg-[#FFF8F8] px-4 py-3 text-xs font-semibold text-[#D6372F]">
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
                onChange={(e) => {
                  setSelectedBank(e.target.value);
                  clearField('bankBin');
                  clearField('bankName');
                }}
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
              <>
                <div>
                  <label className="block text-xs font-bold text-[#15355E]">Mã BIN ngân hàng</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customBin}
                    onChange={(e) => {
                      setCustomBin(e.target.value);
                      clearField('bankBin');
                    }}
                    aria-invalid={fieldErrors.bankBin ? true : undefined}
                    placeholder="VD: 970436"
                    className={inputClass('bankBin')}
                  />
                  <FieldError message={fieldErrors.bankBin} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15355E]">Tên ngân hàng</label>
                  <input
                    type="text"
                    value={customBankName}
                    onChange={(e) => {
                      setCustomBankName(e.target.value);
                      clearField('bankName');
                    }}
                    aria-invalid={fieldErrors.bankName ? true : undefined}
                    placeholder="VD: Ngân hàng Quân đội"
                    className={inputClass('bankName')}
                  />
                  <FieldError message={fieldErrors.bankName} />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-[#15355E]">Số tài khoản</label>
              <input
                type="text"
                inputMode="numeric"
                value={accountNo}
                onChange={(e) => {
                  setAccountNo(e.target.value);
                  clearField('accountNo');
                }}
                aria-invalid={fieldErrors.accountNo ? true : undefined}
                placeholder="VD: 0123456789"
                className={inputClass('accountNo')}
              />
              <FieldError message={fieldErrors.accountNo} />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#15355E]">Tên chủ tài khoản</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => {
                  setAccountName(e.target.value.toUpperCase());
                  clearField('accountName');
                }}
                aria-invalid={fieldErrors.accountName ? true : undefined}
                placeholder="VD: NGUYEN VAN A"
                className={inputClass('accountName')}
              />
              <FieldError message={fieldErrors.accountName} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {saveState === 'saved' && (
              <span className="text-xs font-bold text-[#2E9E52]">Đã lưu thành công</span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saveState === 'saving'}
              className="rounded-xl bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:opacity-60"
            >
              {saveState === 'saving' ? 'Đang lưu...' : 'Lưu cấu hình'}
            </button>
          </div>
        </div>
      )}

      {loadState === 'ready' && savedConfig && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-[#15355E]">Xem trước mã QR (theo cấu hình đã lưu)</h2>
          <p className="mt-1 text-xs text-[#777777]">
            Đây là QR khách sẽ thấy ở trang thanh toán (chưa kèm số tiền và mã đơn).
          </p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-48 w-48 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
              {qrFailed ? (
                <span className="px-3 text-center text-[11px] font-semibold text-[#D6372F]">
                  Không tải được ảnh QR, vui lòng kiểm tra lại thông tin ngân hàng.
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={buildQrPreviewUrl(savedConfig)}
                  src={buildQrPreviewUrl(savedConfig)}
                  alt="Mã QR chuyển khoản xem trước"
                  className="h-full w-full object-contain"
                  onError={() => setQrFailed(true)}
                />
              )}
            </div>
            <dl className="min-w-0 space-y-1 text-xs text-[#555555]">
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 font-bold text-[#15355E]">Ngân hàng</dt>
                <dd className="min-w-0 break-words [overflow-wrap:anywhere]">{savedConfig.bankName}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 font-bold text-[#15355E]">Mã BIN</dt>
                <dd className="min-w-0 break-words">{savedConfig.bankBin}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 font-bold text-[#15355E]">Số tài khoản</dt>
                <dd className="min-w-0 break-words [overflow-wrap:anywhere]">{savedConfig.accountNo}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 font-bold text-[#15355E]">Chủ tài khoản</dt>
                <dd className="min-w-0 break-words [overflow-wrap:anywhere]">{savedConfig.accountName}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
