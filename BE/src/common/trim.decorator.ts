import { Transform } from 'class-transformer';

/**
 * Cắt dấu cách hai đầu của chuỗi trước khi validate, để `@IsNotEmpty()` đặt phía dưới
 * từ chối được giá trị toàn dấu cách. Giá trị không phải chuỗi được giữ nguyên.
 */
export function Trim(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
}
