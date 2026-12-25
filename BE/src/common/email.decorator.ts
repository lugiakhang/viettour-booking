import { Transform } from 'class-transformer';

/** Cắt dấu cách và đưa email về chữ thường, để không phân biệt hoa thường khi đăng ký/đăng nhập. */
export function NormalizeEmail(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
}
