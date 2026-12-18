import { BadRequestException } from '@nestjs/common';
import { vnDayKey, vnDayRange, vnToday } from './vn-day-range.js';

describe.each(['UTC', 'Asia/Ho_Chi_Minh'])('vn-day-range (TZ=%s)', (tz) => {
  const originalTz = process.env.TZ;

  beforeEach(() => {
    process.env.TZ = tz;
  });

  afterAll(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it('vnDayRange: một ngày VN trải từ 00:00 đến 23:59:59.999 giờ VN', () => {
    const { from, to } = vnDayRange('2026-12-01', '2026-12-01');
    expect(from?.toISOString()).toBe('2026-11-30T17:00:00.000Z');
    expect(to?.toISOString()).toBe('2026-12-01T16:59:59.999Z');
  });

  it('vnDayRange: tham số rỗng thì bỏ khóa tương ứng', () => {
    expect(vnDayRange(undefined, undefined)).toEqual({});
    expect(vnDayRange('', '')).toEqual({});
    expect(Object.keys(vnDayRange('2026-12-01', undefined))).toEqual(['from']);
    expect(Object.keys(vnDayRange(undefined, '2026-12-01'))).toEqual(['to']);
  });

  it('vnDayRange: định dạng sai hoặc ngày không có thật ném BadRequestException', () => {
    expect(() => vnDayRange('01/12/2026')).toThrow(BadRequestException);
    expect(() => vnDayRange(undefined, 'abc')).toThrow(BadRequestException);
    expect(() => vnDayRange('2026-02-31')).toThrow(BadRequestException);
  });

  it('vnDayKey: quy đổi thời điểm sang ngày theo giờ VN', () => {
    expect(vnDayKey(new Date('2026-11-30T17:00:00Z'))).toBe('2026-12-01');
    expect(vnDayKey(new Date('2026-12-01T16:59:59Z'))).toBe('2026-12-01');
    expect(vnDayKey(new Date('2026-12-01T17:00:00Z'))).toBe('2026-12-02');
  });

  it('vnToday: trùng vnDayKey của thời điểm hiện tại', () => {
    expect(vnToday()).toBe(vnDayKey(new Date()));
    expect(vnToday()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
