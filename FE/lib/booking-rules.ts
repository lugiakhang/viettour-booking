import { todayVn } from '@/lib/tour-adapter';

/** Giống BE: 10 số bắt đầu bằng 0, hoặc +84 theo sau 9 số (bỏ qua dấu cách, gạch ngang, dấu chấm). */
export const isValidVnPhone = (value: string) => /^(0|\+84)\d{9}$/.test(value.replace(/[\s\-.]/g, ''));

export type PassengerType = 'adult' | 'child' | 'infant';

export const PASSENGER_LABEL: Record<PassengerType, string> = {
  adult: 'Người lớn',
  child: 'Trẻ em',
  infant: 'Em bé',
};

/** Số tuổi tròn tại ngày `day` (cả hai dạng `YYYY-MM-DD`). */
function ageAt(dob: string, day: string): number {
  const years = Number(day.slice(0, 4)) - Number(dob.slice(0, 4));
  return day.slice(5, 10) < dob.slice(5, 10) ? years - 1 : years;
}

/** Trả câu báo lỗi nếu ngày sinh không hợp lệ hoặc lệch loại khách, tính tại ngày khởi hành. */
export function passengerDobError(
  name: string,
  dob: string,
  type: PassengerType,
  departureDate: string,
): string | null {
  if (!dob) return null;
  if (dob > todayVn()) return `Hành khách "${name}": ngày sinh không được ở tương lai.`;
  const age = ageAt(dob, departureDate);
  const ok = type === 'adult' ? age >= 12 : type === 'child' ? age >= 2 && age <= 11 : age < 2;
  if (ok) return null;
  return `Hành khách "${name}": ${age} tuổi tại ngày khởi hành, không đúng loại ${PASSENGER_LABEL[type].toLowerCase()} (người lớn từ 12, trẻ em 2 – 11, em bé dưới 2).`;
}
