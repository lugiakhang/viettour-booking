import { Transform } from 'class-transformer';

/** Số điện thoại Việt Nam: 10 số bắt đầu bằng 0, hoặc +84 theo sau 9 số. */
export const VN_PHONE_REGEX = /^(0|\+84)\d{9}$/;

/** Bỏ dấu cách, gạch ngang và dấu chấm trong số điện thoại trước khi kiểm tra. */
export const NormalizePhone = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/[\s\-.]/g, '') : value,
  );
