import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * SCRUM-109 (Task E) — báo cáo lọc/gom theo NGÀY GIỜ VIỆT NAM của `createdAt`.
 * Chạy hai lần: `TZ=UTC` (Docker) và `TZ=Asia/Ho_Chi_Minh` (máy dev) — kết quả phải giống nhau.
 * Đơn mẫu có mã `FIX-E-*`, chèn bằng SQL với `createdAt` định trước và tự xóa khi xong.
 */

const PREFIX = 'FIX-E-';

// [mã, thời điểm tạo (có offset +07 = giờ VN), trạng thái, tổng tiền, tour]
const FIXTURES: Array<[string, string, string, number, 'HALONG' | 'DANANG']> = [
  ['FIX-E-0030', '2026-12-01T00:30:00+07:00', 'confirmed', 1_000_000, 'HALONG'],
  ['FIX-E-2330', '2026-12-01T23:30:00+07:00', 'completed', 2_000_000, 'HALONG'],
  ['FIX-E-PREV', '2026-11-30T23:59:00+07:00', 'confirmed', 4_000_000, 'DANANG'],
  ['FIX-E-NEXT', '2026-12-02T00:00:00+07:00', 'confirmed', 8_000_000, 'DANANG'],
  // Đơn chờ duyệt cùng ngày: không được tính vào doanh thu.
  ['FIX-E-PEND', '2026-12-01T12:00:00+07:00', 'pending', 16_000_000, 'HALONG'],
];

describe('Reports — lọc & gom theo ngày giờ VN (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let adminToken: string;
  let staffToken: string;

  const get = (path: string, token = adminToken) =>
    request(app.getHttpServer()).get(path).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    // Bảo đảm test thật sự chạy ở múi giờ được yêu cầu (tránh "xanh giả").
    if (process.env.TZ === 'UTC') expect(new Date().getTimezoneOffset()).toBe(0);
    if (process.env.TZ === 'Asia/Ho_Chi_Minh') expect(new Date().getTimezoneOffset()).toBe(-420);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
    dataSource = app.get(DataSource);

    const login = async (email: string) => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'Test@123' });
      expect(res.status).toBe(201);
      return res.body.accessToken as string;
    };
    adminToken = await login('admin@test.com');
    staffToken = await login('staff@test.com');

    await dataSource.query(`DELETE FROM bookings WHERE "bookingCode" LIKE '${PREFIX}%'`);

    const [halong] = await dataSource.query(
      `SELECT s.id FROM tour_schedules s JOIN tours t ON t.id = s."tourId"
       WHERE t.name LIKE 'Vịnh Hạ Long%' ORDER BY s."departureDate" LIMIT 1`,
    );
    const [danang] = await dataSource.query(
      `SELECT s.id FROM tour_schedules s JOIN tours t ON t.id = s."tourId"
       WHERE t.name LIKE 'Đà Nẵng - Cầu Vàng%' ORDER BY s."departureDate" LIMIT 1`,
    );
    const [customer] = await dataSource.query(`SELECT id FROM users WHERE email = 'customer@test.com'`);
    const scheduleOf = { HALONG: halong.id, DANANG: danang.id };

    for (const [code, createdAt, status, total, tour] of FIXTURES) {
      // `createdAt` là timestamp KHÔNG múi giờ, DB ghi theo múi giờ phiên của Postgres (now()).
      // Quy đổi từ thời điểm tuyệt đối về đúng kiểu giá trị đó để fixture không phụ thuộc cấu hình DB.
      await dataSource.query(
        `INSERT INTO bookings ("bookingCode", "totalPrice", status, "createdAt", "userId", "tourScheduleId")
         VALUES ($1, $2, $3::bookings_status_enum,
                 ($4::timestamptz AT TIME ZONE current_setting('TimeZone')),
                 $5, $6)`,
        [code, total, status, createdAt, customer.id, scheduleOf[tour]],
      );
    }
  });

  afterAll(async () => {
    await dataSource.query(`DELETE FROM bookings WHERE "bookingCode" LIKE '${PREFIX}%'`);
    await app.close();
  });

  const DAY = 'from=2026-12-01&to=2026-12-01';

  it('revenue: khoảng 01/12→01/12 đếm đúng 2 đơn (00:30 và 23:30 giờ VN), bỏ đơn 30/11 23:59 và 02/12 00:00', async () => {
    const res = await get(`/reports/revenue?${DAY}`).expect(200);
    expect(res.body.totalBookings).toBe(2);
    expect(res.body.totalRevenue).toBe(3_000_000);
  });

  it('revenue-by-day: chỉ ra đúng ngày 2026-12-01 với tổng của 2 đơn đó', async () => {
    const res = await get(`/reports/revenue-by-day?${DAY}`).expect(200);
    expect(res.body).toEqual([{ day: '2026-12-01', revenue: 3_000_000 }]);
  });

  it('revenue-by-day: khoảng rộng gán mỗi đơn đúng ngày giờ VN (cùng quy tắc với bộ lọc)', async () => {
    const res = await get('/reports/revenue-by-day?from=2026-11-30&to=2026-12-02').expect(200);
    expect(res.body).toEqual([
      { day: '2026-11-30', revenue: 4_000_000 },
      { day: '2026-12-01', revenue: 3_000_000 },
      { day: '2026-12-02', revenue: 8_000_000 },
    ]);
  });

  it('revenue-by-region: chỉ tính đơn trong ngày (Miền Bắc 3.000.000)', async () => {
    const res = await get(`/reports/revenue-by-region?${DAY}`).expect(200);
    expect(res.body).toEqual([{ region: 'mien_bac', revenue: 3_000_000 }]);
  });

  it('top-tours: chỉ tính đơn trong khoảng ngày', async () => {
    const res = await get(`/reports/top-tours?${DAY}`).expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].tourName).toMatch(/^Vịnh Hạ Long/);
    expect(res.body[0].bookingCount).toBe(2);
    expect(res.body[0].revenue).toBe(3_000_000);
    const [tour] = await dataSource.query('SELECT "thumbnailUrl" FROM tours WHERE id = $1', [
      res.body[0].tourId,
    ]);
    expect(res.body[0].thumbnailUrl).toBe(tour.thumbnailUrl);

    const other = await get('/reports/top-tours?from=2026-11-30&to=2026-11-30').expect(200);
    expect(other.body).toHaveLength(1);
    expect(other.body[0].tourName).toMatch(/^Đà Nẵng/);
    expect(other.body[0].revenue).toBe(4_000_000);
  });

  it('top-tours: không truyền khoảng ngày thì tính toàn thời gian như cũ (có cả hai tour mẫu)', async () => {
    const res = await get('/reports/top-tours').expect(200);
    const names = (res.body as Array<{ tourName: string }>).map((t) => t.tourName);
    expect(names.some((n) => n.startsWith('Vịnh Hạ Long'))).toBe(true);
    expect(names.some((n) => n.startsWith('Đà Nẵng'))).toBe(true);
  });

  it('export csv: cùng khoảng ngày ra cùng số với revenue / revenue-by-day / top-tours', async () => {
    const res = await get(`/reports/export?${DAY}`).expect(200);
    const csv = res.text;
    const lines = csv.split('\n');
    const idx = lines.findIndex((l) => l.startsWith('Tổng doanh thu'));
    expect(lines[idx + 1]).toBe('3000000,2');
    expect(lines).toContain('2026-12-01,3000000');
    expect(lines.filter((l) => /^\d{4}-\d{2}-\d{2},/.test(l))).toEqual(['2026-12-01,3000000']);
    const topIdx = lines.findIndex((l) => l.startsWith('Tên tour,'));
    const topRows = lines.slice(topIdx + 1).filter((l) => l.trim() !== '');
    expect(topRows).toHaveLength(1);
    expect(topRows[0]).toMatch(/,2,3000000$/);
  });

  it('từ ngày lớn hơn đến ngày trả 400 bằng tiếng Việt (mọi endpoint có khoảng ngày)', async () => {
    for (const path of ['revenue', 'revenue-by-day', 'revenue-by-region', 'top-tours', 'export']) {
      const res = await get(`/reports/${path}?from=2026-12-02&to=2026-12-01`).expect(400);
      expect(String(res.body.message)).toBe('Từ ngày không được lớn hơn đến ngày');
    }
  });

  it('ngày sai định dạng hoặc để trống trả 400 bằng tiếng Việt, không lộ chữ tiếng Anh của validator', async () => {
    for (const q of ['from=01/12/2026', 'to=abc', 'to=', 'from=2026-02-31']) {
      const res = await get(`/reports/revenue?${q}`).expect(400);
      const message = String(res.body.message);
      expect(message).toMatch(/Ngày không hợp lệ/);
      expect(message).not.toMatch(/ISO 8601|must be/);
    }
  });

  it('staff vẫn bị chặn 403 ở mọi endpoint báo cáo', async () => {
    for (const path of ['revenue', 'top-tours', 'revenue-by-day', 'revenue-by-region', 'export']) {
      await get(`/reports/${path}?${DAY}`, staffToken).expect(403);
    }
  });
});
