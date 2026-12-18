import { Test, TestingModule } from '@nestjs/testing';
import { ClassSerializerInterceptor, INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { vnToday } from './../src/common/vn-day-range.js';

/**
 * SCRUM-109 (nhóm B) — Quản lý tour: chạy request thật vào toàn bộ AppModule + DB thật
 * (DB trong BE/.env). Dữ liệu test có tiền tố "FIX-B-E2E-" và được dọn trong afterAll.
 */
const PREFIX = 'FIX-B-E2E-';
const addDays = (days: number) => {
  const d = new Date(`${vnToday()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

describe('Quản lý tour (e2e)', () => {
  let app: INestApplication<App>;
  let ds: DataSource;
  let adminToken: string;
  let customerToken: string;
  let categoryId: string;
  let seq = 0;

  const http = () => request(app.getHttpServer());
  const admin = (req: request.Test) => req.set('Authorization', `Bearer ${adminToken}`);
  const uniqueName = (tag: string) => `${PREFIX}${Date.now()}-${seq++}-${tag}`;

  const createTour = async (tag: string, extra: Record<string, unknown> = {}) => {
    const res = await admin(http().post('/tours')).send({
      name: uniqueName(tag),
      description: 'Mô tả tour test',
      price: 1500000,
      categoryId,
      ...extra,
    });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    return res.body as { id: string; name: string };
  };
  const createSchedule = async (tourId: string, body: Record<string, unknown>) => {
    const res = await admin(http().post(`/tours/${tourId}/schedules`)).send(body);
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    return res.body as { id: string };
  };
  const toursNamed = async (name: string) =>
    ds.query<{ id: string }[]>('SELECT id FROM tours WHERE name = $1', [name]);
  const message = (res: request.Response) =>
    Array.isArray(res.body?.message) ? res.body.message.join(' | ') : String(res.body?.message ?? '');

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    // Giống src/main.ts: pipe validate + serializer (nếu không, DTO không được kiểm tra/transform).
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
    ds = app.get(DataSource);

    const adminLogin = await http()
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'Test@123' });
    expect(adminLogin.status).toBe(201);
    adminToken = adminLogin.body.accessToken;
    const customerLogin = await http()
      .post('/auth/login')
      .send({ email: 'customer@test.com', password: 'Test@123' });
    expect(customerLogin.status).toBe(201);
    customerToken = customerLogin.body.accessToken;

    const categories = await http().get('/categories');
    categoryId = categories.body[0].id;
  });

  afterAll(async () => {
    const ids = (
      await ds.query<{ id: string }[]>('SELECT id FROM tours WHERE name LIKE $1', [`${PREFIX}%`])
    ).map((r) => r.id);
    if (ids.length > 0) {
      await ds.query(
        `DELETE FROM booking_details WHERE "bookingId" IN (SELECT b.id FROM bookings b JOIN tour_schedules s ON s.id = b."tourScheduleId" WHERE s."tourId" = ANY($1))`,
        [ids],
      );
      await ds.query(
        `DELETE FROM bookings WHERE "tourScheduleId" IN (SELECT id FROM tour_schedules WHERE "tourId" = ANY($1))`,
        [ids],
      );
      await ds.query('DELETE FROM reviews WHERE "tourId" = ANY($1)', [ids]);
      await ds.query('DELETE FROM tour_schedules WHERE "tourId" = ANY($1)', [ids]);
      await ds.query('DELETE FROM tour_images WHERE "tourId" = ANY($1)', [ids]);
      await ds.query('DELETE FROM tours WHERE id = ANY($1)', [ids]);
    }
    await app.close();
  });

  describe('GET /tours — scheduleCount', () => {
    it('mỗi tour trả thêm scheduleCount đúng bằng số lịch thật', async () => {
      const tour = await createTour('count');
      await createSchedule(tour.id, { departureDate: addDays(10), maxSeats: 10 });
      await createSchedule(tour.id, { departureDate: addDays(20), maxSeats: 10 });

      const res = await http().get('/tours').query({ limit: 100 });
      expect(res.status).toBe(200);
      const items = res.body.items as { id: string; scheduleCount: number }[];
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(typeof item.scheduleCount).toBe('number');
        const real = await ds.query<{ n: string }[]>(
          'SELECT COUNT(*)::int AS n FROM tour_schedules WHERE "tourId" = $1',
          [item.id],
        );
        expect(item.scheduleCount).toBe(Number(real[0].n));
      }
      expect(items.find((t) => t.id === tour.id)?.scheduleCount).toBe(2);
    });

    it('lọc status=active không trả tour ngừng bán', async () => {
      const tour = await createTour('inactive', { status: 'inactive' });
      const res = await http().get('/tours').query({ limit: 100, status: 'active' });
      expect(res.status).toBe(200);
      expect((res.body.items as { id: string }[]).some((t) => t.id === tour.id)).toBe(false);
      const all = await http().get('/tours').query({ limit: 100 });
      expect((all.body.items as { id: string }[]).some((t) => t.id === tour.id)).toBe(true);
    });
  });

  describe('POST /tours — validate dữ liệu nhập', () => {
    const base = () => ({ description: 'Mô tả', price: 1000000, categoryId });

    it('tên toàn dấu cách bị từ chối 400', async () => {
      const res = await admin(http().post('/tours')).send({ ...base(), name: '   ' });
      expect(res.status).toBe(400);
      expect(message(res)).toMatch(/Tên tour/);
    });

    it('tên 300 ký tự bị từ chối 400 bằng tiếng Việt', async () => {
      const res = await admin(http().post('/tours')).send({
        ...base(),
        name: PREFIX + 'L'.repeat(300 - PREFIX.length),
      });
      expect(res.status).toBe(400);
      expect(message(res)).toMatch(/không quá 200 ký tự/);
    });

    it('tên đúng 200 ký tự được nhận và được cắt dấu cách hai đầu', async () => {
      const long = PREFIX + 'M'.repeat(200 - PREFIX.length);
      const res = await admin(http().post('/tours')).send({ ...base(), name: `  ${long}  ` });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.name).toBe(long);
    });

    it('giá âm hoặc quá lớn bị từ chối bằng tiếng Việt', async () => {
      const neg = await admin(http().post('/tours')).send({ ...base(), name: uniqueName('neg'), price: -5 });
      expect(neg.status).toBe(400);
      expect(message(neg)).toMatch(/Giá tour/);
      const huge = await admin(http().post('/tours')).send({
        ...base(),
        name: uniqueName('huge'),
        price: 999999999999,
      });
      expect(huge.status).toBe(400);
      expect(message(huge)).toMatch(/Giá tour/);
    });

    it('PATCH tên toàn dấu cách bị từ chối 400', async () => {
      const tour = await createTour('patch-name');
      const res = await admin(http().patch(`/tours/${tour.id}`)).send({ name: '    ' });
      expect(res.status).toBe(400);
    });
  });

  describe('Lịch khởi hành — ngày quá khứ', () => {
    it('POST lịch có ngày < hôm nay (giờ VN) trả 400 tiếng Việt, không tạo lịch', async () => {
      const tour = await createTour('past-create');
      const res = await admin(http().post(`/tours/${tour.id}/schedules`)).send({
        departureDate: addDays(-1),
        maxSeats: 10,
      });
      expect(res.status).toBe(400);
      expect(message(res)).toMatch(/quá khứ/);
      expect(await http().get(`/tours/${tour.id}/schedules`).then((r) => r.body)).toHaveLength(0);
    });

    it('lịch hôm nay vẫn tạo được', async () => {
      const tour = await createTour('today');
      const res = await admin(http().post(`/tours/${tour.id}/schedules`)).send({
        departureDate: vnToday(),
        maxSeats: 10,
      });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
    });

    it('ngày không có thật (2026-02-31) trả 400 chứ không phải 500', async () => {
      const tour = await createTour('bad-date');
      const res = await admin(http().post(`/tours/${tour.id}/schedules`)).send({
        departureDate: '2099-02-31',
        maxSeats: 10,
      });
      expect(res.status).toBe(400);
    });

    it('PATCH đổi lịch sang ngày quá khứ trả 400; sửa số chỗ lịch quá khứ đã có (giữ ngày) vẫn được', async () => {
      const tour = await createTour('past-update');
      const future = await createSchedule(tour.id, { departureDate: addDays(15), maxSeats: 10 });
      const toPast = await admin(http().patch(`/tours/${tour.id}/schedules/${future.id}`)).send({
        departureDate: addDays(-3),
      });
      expect(toPast.status).toBe(400);
      expect(message(toPast)).toMatch(/quá khứ/);

      // lịch quá khứ đã tồn tại sẵn (chèn thẳng DB, mô phỏng dữ liệu cũ)
      const inserted = await ds.query<{ id: string }[]>(
        `INSERT INTO tour_schedules ("tourId", "departureDate", "maxSeats", "bookedSeats") VALUES ($1, $2, 10, 0) RETURNING id`,
        [tour.id, addDays(-30)],
      );
      const keepDate = await admin(
        http().patch(`/tours/${tour.id}/schedules/${inserted[0].id}`),
      ).send({ departureDate: addDays(-30), maxSeats: 25 });
      expect(keepDate.status, JSON.stringify(keepDate.body)).toBe(200);
      expect(keepDate.body.maxSeats).toBe(25);
    });

    it('lịch hết hạn không xuất hiện ở /tours/schedules/upcoming và tour ngừng bán cũng không', async () => {
      const inactive = await createTour('upcoming-inactive', { status: 'inactive' });
      const sch = await createSchedule(inactive.id, { departureDate: addDays(5), maxSeats: 10 });
      const res = await http().get('/tours/schedules/upcoming').query({ limit: 50 });
      expect(res.status).toBe(200);
      const ids = (res.body as { id: string }[]).map((s) => s.id);
      expect(ids).not.toContain(sch.id);
    });
  });

  describe('Xóa lịch có đơn', () => {
    it('DELETE lịch đã có đơn trả 400 tiếng Việt và lịch còn nguyên', async () => {
      const tour = await createTour('del-booked');
      const sch = await createSchedule(tour.id, { departureDate: addDays(25), maxSeats: 10 });
      const booking = await http()
        .post('/bookings')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          tourScheduleId: sch.id,
          details: [{ passengerName: 'FIX-B Khách', passengerType: 'adult' }],
        });
      expect(booking.status, JSON.stringify(booking.body)).toBe(201);

      const res = await admin(http().delete(`/tours/${tour.id}/schedules/${sch.id}`));
      expect(res.status).toBe(400);
      expect(message(res)).toBe('Không thể xóa lịch khởi hành đã có đơn đặt');
      expect(await http().get(`/tours/${tour.id}/schedules`).then((r) => r.body)).toHaveLength(1);
    });
  });

  describe('Lưu tour + lịch trong MỘT giao dịch', () => {
    it('POST /tours kèm schedules[] tạo tour và đủ lịch; lịch không có giá riêng thì priceOverride null', async () => {
      const name = uniqueName('atomic-ok');
      const res = await admin(http().post('/tours')).send({
        name,
        description: 'Mô tả',
        price: 2000000,
        categoryId,
        schedules: [
          { departureDate: addDays(10), maxSeats: 12 },
          { departureDate: addDays(20), maxSeats: 8, priceOverride: 2500000 },
        ],
      });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      const schedules = await http().get(`/tours/${res.body.id}/schedules`);
      expect(schedules.body).toHaveLength(2);
      const byDate = Object.fromEntries(
        (schedules.body as { departureDate: string; priceOverride: string | null }[]).map((s) => [
          s.departureDate,
          s.priceOverride,
        ]),
      );
      expect(byDate[addDays(10)]).toBeNull();
      expect(Number(byDate[addDays(20)])).toBe(2500000);
    });

    it('lịch thứ 2 hỏng (quá khứ) thì KHÔNG còn tour dở dang trong DB, bấm lại vẫn không sinh tour', async () => {
      const name = uniqueName('atomic-fail');
      const body = {
        name,
        description: 'Mô tả',
        price: 2000000,
        categoryId,
        schedules: [
          { departureDate: addDays(10), maxSeats: 12 },
          { departureDate: addDays(-2), maxSeats: 8 },
        ],
      };
      const first = await admin(http().post('/tours')).send(body);
      expect(first.status).toBe(400);
      expect(message(first)).toMatch(/quá khứ/);
      expect(await toursNamed(name)).toHaveLength(0);
      const second = await admin(http().post('/tours')).send(body);
      expect(second.status).toBe(400);
      expect(await toursNamed(name)).toHaveLength(0);
    });

    it('PATCH /tours/:id: sửa tên + lịch lỗi (hạ chỗ dưới số đã đặt) thì tên KHÔNG bị lưu một nửa', async () => {
      const tour = await createTour('atomic-patch');
      const sch = await createSchedule(tour.id, { departureDate: addDays(30), maxSeats: 10 });
      await http()
        .post('/bookings')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          tourScheduleId: sch.id,
          details: [
            { passengerName: 'FIX-B A', passengerType: 'adult' },
            { passengerName: 'FIX-B B', passengerType: 'adult' },
            { passengerName: 'FIX-B C', passengerType: 'adult' },
          ],
        })
        .expect(201);

      const res = await admin(http().patch(`/tours/${tour.id}`)).send({
        name: `${tour.name}-doi-ten`,
        price: 9999999,
        schedules: [{ id: sch.id, departureDate: addDays(30), maxSeats: 2 }],
      });
      expect(res.status).toBe(400);
      expect(message(res)).toMatch(/Số chỗ đã đặt không được vượt quá/);
      const after = await http().get(`/tours/${tour.id}`);
      expect(after.body.name).toBe(tour.name);
      expect(Number(after.body.price)).toBe(1500000);
    });

    it('PATCH với removedScheduleIds chứa lịch có đơn bị từ chối cả giao dịch', async () => {
      const tour = await createTour('atomic-remove');
      const booked = await createSchedule(tour.id, { departureDate: addDays(31), maxSeats: 10 });
      const spare = await createSchedule(tour.id, { departureDate: addDays(32), maxSeats: 10 });
      await http()
        .post('/bookings')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          tourScheduleId: booked.id,
          details: [{ passengerName: 'FIX-B Khách', passengerType: 'adult' }],
        })
        .expect(201);

      const res = await admin(http().patch(`/tours/${tour.id}`)).send({
        name: `${tour.name}-moi`,
        removedScheduleIds: [spare.id, booked.id],
      });
      expect(res.status).toBe(400);
      expect(message(res)).toBe('Không thể xóa lịch khởi hành đã có đơn đặt');
      const schedules = await http().get(`/tours/${tour.id}/schedules`);
      expect(schedules.body).toHaveLength(2);
      expect((await http().get(`/tours/${tour.id}`)).body.name).toBe(tour.name);
    });

    it('PATCH hợp lệ: sửa tên, xóa 1 lịch, thêm 1 lịch, sửa 1 lịch, đặt lại giá riêng về trống (theo giá tour)', async () => {
      const tour = await createTour('atomic-patch-ok');
      const a = await createSchedule(tour.id, { departureDate: addDays(40), maxSeats: 10, priceOverride: 1700000 });
      const b = await createSchedule(tour.id, { departureDate: addDays(41), maxSeats: 10 });
      const res = await admin(http().patch(`/tours/${tour.id}`)).send({
        name: `${tour.name}-ok`,
        price: 1800000,
        schedules: [
          { id: a.id, departureDate: addDays(40), maxSeats: 15, priceOverride: null },
          { departureDate: addDays(50), maxSeats: 5 },
        ],
        removedScheduleIds: [b.id],
      });
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      const schedules = (await http().get(`/tours/${tour.id}/schedules`)).body as {
        id: string;
        maxSeats: number;
        priceOverride: string | null;
      }[];
      expect(schedules).toHaveLength(2);
      const updated = schedules.find((s) => s.id === a.id);
      expect(updated?.maxSeats).toBe(15);
      expect(updated?.priceOverride).toBeNull();
      expect(schedules.some((s) => s.id === b.id)).toBe(false);
      expect((await http().get(`/tours/${tour.id}`)).body.name).toBe(`${tour.name}-ok`);
    });
  });

  describe('Riêng tư: người đánh giá trong dữ liệu công khai', () => {
    const PUBLIC_REVIEWER_FIELDS = ['avatarUrl', 'fullName', 'id'];
    let tourWithReview: string;

    beforeAll(async () => {
      const tour = await createTour('review-privacy');
      tourWithReview = tour.id;
      const customer = await ds.query<{ id: string }[]>(
        `SELECT id FROM users WHERE email = 'customer@test.com'`,
      );
      await ds.query(
        `INSERT INTO reviews ("tourId", "userId", rating, comment) VALUES ($1, $2, 5, 'FIX-B đánh giá thử')`,
        [tour.id, customer[0].id],
      );
    });

    it('GET /tours/:id KHÔNG token: reviews[].user chỉ có id, fullName, avatarUrl', async () => {
      const res = await http().get(`/tours/${tourWithReview}`);
      expect(res.status).toBe(200);
      const reviews = res.body.reviews as { user: Record<string, unknown> }[];
      expect(reviews.length).toBeGreaterThan(0);
      for (const review of reviews) {
        expect(Object.keys(review.user).sort()).toEqual(PUBLIC_REVIEWER_FIELDS);
        expect(typeof review.user.fullName).toBe('string');
      }
      const raw = JSON.stringify(res.body);
      expect(raw).not.toContain('customer@test.com');
    });

    it('GET /tours/:id/reviews không token: user chỉ có id, fullName, avatarUrl', async () => {
      const res = await http().get(`/tours/${tourWithReview}/reviews`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
      for (const review of res.body as { user: Record<string, unknown> }[]) {
        expect(Object.keys(review.user).sort()).toEqual(PUBLIC_REVIEWER_FIELDS);
      }
    });

    it('GET /reviews/recent không token: user chỉ có id, fullName, avatarUrl', async () => {
      const res = await http().get('/reviews/recent').query({ limit: 20 });
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
      for (const review of res.body as { user: Record<string, unknown> }[]) {
        expect(Object.keys(review.user).sort()).toEqual(PUBLIC_REVIEWER_FIELDS);
      }
    });
  });
});
