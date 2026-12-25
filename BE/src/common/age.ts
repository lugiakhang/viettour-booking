/** Số tuổi tròn của người sinh ngày `dob` tại ngày `day` (cả hai dạng `YYYY-MM-DD...`). */
export function ageAt(dob: string, day: string): number {
  const years = Number(day.slice(0, 4)) - Number(dob.slice(0, 4));
  // Chưa tới sinh nhật trong năm đó thì trừ 1.
  return day.slice(5, 10) < dob.slice(5, 10) ? years - 1 : years;
}
