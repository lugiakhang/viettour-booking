import { ageAt } from './age.js';

describe('ageAt', () => {
  it('tính đủ tuổi đúng ngày sinh nhật, thiếu 1 ngày thì chưa đủ', () => {
    expect(ageAt('2014-05-20', '2026-05-20')).toBe(12);
    expect(ageAt('2014-05-21', '2026-05-20')).toBe(11);
  });

  it('em bé chưa tròn 2 tuổi', () => {
    expect(ageAt('2025-01-01', '2026-12-31')).toBe(1);
  });
});
