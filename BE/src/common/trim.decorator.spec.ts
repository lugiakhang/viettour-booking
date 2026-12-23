import { plainToInstance } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';
import { validate } from 'class-validator';
import { Trim } from './trim.decorator.js';

class Sample {
  @Trim()
  @IsNotEmpty()
  name: unknown;
}

describe('Trim', () => {
  it('chuỗi toàn dấu cách bị từ chối', async () => {
    const dto = plainToInstance(Sample, { name: '   ' });
    expect((await validate(dto)).length).toBeGreaterThan(0);
  });

  it('cắt dấu cách hai đầu và không báo lỗi', async () => {
    const dto = plainToInstance(Sample, { name: '  abc ' });
    expect(dto.name).toBe('abc');
    expect(await validate(dto)).toHaveLength(0);
  });

  it('giá trị không phải chuỗi được giữ nguyên', () => {
    expect(plainToInstance(Sample, { name: 5 }).name).toBe(5);
  });
});
