import { ValidateBy, type ValidationOptions } from 'class-validator';
import { vnToday } from './vn-day-range.js';

/** Ngày (`YYYY-MM-DD...`) không được sau hôm nay theo giờ Việt Nam. */
export function IsNotFutureDate(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isNotFutureDate',
      validator: {
        validate: (value: unknown) => typeof value === 'string' && value.slice(0, 10) <= vnToday(),
      },
    },
    options,
  );
}
