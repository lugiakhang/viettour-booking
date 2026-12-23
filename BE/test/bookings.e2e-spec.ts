import { Test, TestingModule } from '@nestjs/testing';
import { ClassSerializerInterceptor, INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { vnToday } from './../src/common/vn-day-range.js';

vi.setConfig({ testTimeout: 30000, hookTimeout: 60000 });

/**
 * SCRUM-109 Task A — đơn đặt tour: chuyển trạng thái an toàn, hoàn/giữ chỗ đúng một lần,
 * không đặt lịch đã qua, không đổi biên lai khi đơn đã chốt, lọc theo ngày giờ VN.
 * Chạy request thật vào toàn bộ AppModule + DB thật (viettour_fix_a). Dữ liệu tạo ra có tiền tố FIX-A-.
 */

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const addDays = (day: string, days: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

describe('Đơn đặt tour (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let adminToken: string;
  let customerToken: string;
  let tourId: string;

  const http = () => request(app.getHttpServer());
  const asAdmin = (r: request.Test) => r.set('Authorization', `Bearer ${adminToken}`);
  const asCustomer = (r: request.Test) => r.set('Authorization', `Bearer ${customerToken}`);

  async function createSchedule(departureDate: string, bookedSeats = 20, maxSeats = 40) {
    const rows = await dataSource.query(
      `INSERT INTO tour_schedules ("tourId","departureDate","maxSeats","bookedSeats") VALUES ($1,$2,$3,$4) RETURNING id`,
      [tourId, departureDate, maxSeats, bookedSeats],
    );
    return rows[0].id as string;
  }

  const bookedSeatsOf = async (scheduleId: string) => {
    const rows = await dataSource.query(`SELECT "bookedSeats" FROM tour_schedules WHERE id=$1`, [
      scheduleId,
    ]);
    return rows[0].bookedSeats as number;
  };

  const people = (adults: number, infants = 0) => [
    ...Array.from({ length: adults }, (_, i) => ({
      passengerName: `FIX-A-Khach ${i + 1}`,
      passengerType: 'adult',
    })),
    ...Array.from({ length: infants }, (_, i) => ({
      passengerName: `FIX-A-Be ${i + 1}`,
      passengerType: 'infant',
    })),
  ];

  async function createBooking(scheduleId: string, adults = 2, infants = 0) {
    const res = await asCustomer(
      http()
        .post('/bookings')
        .send({ tourScheduleId: scheduleId, details: people(adults, infants), note: 'FIX-A-ghi chu' }),
    );
    expect(res.status).toBe(201);
    return res.body.id as string;
  }

  const patchStatus = (bookingId: string, status: string) =>
    asAdmin(http().patch(`/bookings/${bookingId}/status`).send({ status }));

  const upload = (bookingId: string) =>
    asCustomer(
      http().post(`/bookings/${bookingId}/payment-proof`).attach('file', PNG_1PX, 'FIX-A-proof.png'),
    );

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    // Giống src/main.ts: nếu thiếu, validate DTO và ẩn passwordHash sẽ không được kiểm thật.
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
    dataSource = app.get(DataSource);

    // Đăng nhập đúng 2 lần để không chạm giới hạn 5 lần/phút của /auth/login.
    const [adminRes, customerRes] = await Promise.all([
      http().post('/auth/login').send({ email: 'admin@test.com', password: 'Test@123' }),
      http().post('/auth/login').send({ email: 'customer@test.com', password: 'Test@123' }),
    ]);
    expect(adminRes.status).toBe(201);
    expect(customerRes.status).toBe(201);
    adminToken = adminRes.body.accessToken;
    customerToken = customerRes.body.accessToken;

    const category = await dataSource.query(`SELECT id FROM categories LIMIT 1`);
    const tour = await dataSource.query(
      `INSERT INTO tours (name, description, price, "categoryId", status)
       VALUES ($1,$2,$3,$4,'active') RETURNING id`,
      [`FIX-A-Tour e2e ${Date.now()}`, 'FIX-A- tour kiểm thử đơn đặt tour', 1000000, category[0].id],
    );
    tourId = tour[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Chuyển trạng thái đơn', () => {
    it('từ chối rồi gửi lại "từ chối" thì lần 2 trả 400 và chỗ chỉ hoàn đúng một lần', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);
      expect(await bookedSeatsOf(scheduleId)).toBe(22);

      const first = await patchStatus(bookingId, 'rejected');
      expect(first.status).toBe(200);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);

      const second = await patchStatus(bookingId, 'rejected');
      expect(second.status).toBe(400);
      expect(second.body.message).toContain('không thể chuyển sang');
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('hai PATCH "từ chối" gửi song song thì đúng một cái 200, một cái 400, chỗ giảm đúng một lần', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2, 1);
      // 2 người lớn chiếm 2 chỗ, em bé không chiếm chỗ.
      expect(await bookedSeatsOf(scheduleId)).toBe(22);

      const results = await Promise.all([
        patchStatus(bookingId, 'rejected'),
        patchStatus(bookingId, 'rejected'),
      ]);
      const statuses = results.map((r) => r.status).sort((x, y) => x - y);
      expect(statuses).toEqual([200, 400]);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('duyệt và từ chối cùng lúc: chỉ một cái thắng, số chỗ khớp trạng thái cuối', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 3);
      expect(await bookedSeatsOf(scheduleId)).toBe(23);

      // pending có thể sang confirmed hoặc rejected: cả hai hợp lệ từ pending nhưng chỉ
      // một lệnh được thắng, lệnh sau thấy trạng thái đã đổi.
      const results = await Promise.all([
        patchStatus(bookingId, 'confirmed'),
        patchStatus(bookingId, 'rejected'),
      ]);
      const ok = results.filter((r) => r.status === 200);
      const failed = results.filter((r) => r.status === 400);
      // confirmed -> rejected không hợp lệ, rejected -> confirmed cũng không: tối đa một cái 200.
      expect(ok.length).toBe(1);
      expect(failed.length).toBe(1);

      const rows = await dataSource.query(`SELECT status FROM bookings WHERE id=$1`, [bookingId]);
      const finalStatus = rows[0].status as string;
      expect(await bookedSeatsOf(scheduleId)).toBe(finalStatus === 'rejected' ? 20 : 23);
    });

    it('đơn đã hủy không đổi sang xác nhận được (400) và chỗ không bị trừ lại', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      await asCustomer(http().patch(`/bookings/${bookingId}/cancel`)).expect(200);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);

      const res = await patchStatus(bookingId, 'confirmed');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe(
        'Đơn đang ở trạng thái "Đã hủy", không thể chuyển sang "Xác nhận"',
      );
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('đơn đã xác nhận không sang "từ chối" được (400) nhưng sang "hoàn thành" được (200)', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);
      await patchStatus(bookingId, 'confirmed').expect(200);

      const reject = await patchStatus(bookingId, 'rejected');
      expect(reject.status).toBe(400);
      expect(await bookedSeatsOf(scheduleId)).toBe(22);

      const complete = await patchStatus(bookingId, 'completed');
      expect(complete.status).toBe(200);
      expect(complete.body.status).toBe('completed');

      const again = await patchStatus(bookingId, 'completed');
      expect(again.status).toBe(400);
      const back = await patchStatus(bookingId, 'confirmed');
      expect(back.status).toBe(400);
    });

    it('đơn chờ duyệt không nhảy thẳng sang "hoàn thành"', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      const res = await patchStatus(bookingId, 'completed');
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('không thể chuyển sang "Hoàn thành"');
    });

    it('đơn xác nhận rồi vẫn hủy được và hoàn chỗ đúng một lần', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);
      await patchStatus(bookingId, 'confirmed').expect(200);
      await patchStatus(bookingId, 'cancelled').expect(200);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
      await patchStatus(bookingId, 'cancelled').expect(400);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('khách hủy đơn pending của mình được, hủy lần hai trả 400, chỗ chỉ hoàn một lần', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);

      const first = await asCustomer(http().patch(`/bookings/${bookingId}/cancel`));
      expect(first.status).toBe(200);
      expect(first.body.status).toBe('cancelled');
      expect(await bookedSeatsOf(scheduleId)).toBe(20);

      const second = await asCustomer(http().patch(`/bookings/${bookingId}/cancel`));
      expect(second.status).toBe(400);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('khách bấm hủy hai lần song song thì chỗ chỉ hoàn một lần', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);
      const results = await Promise.all([
        asCustomer(http().patch(`/bookings/${bookingId}/cancel`)),
        asCustomer(http().patch(`/bookings/${bookingId}/cancel`)),
      ]);
      expect(results.map((r) => r.status).sort((x, y) => x - y)).toEqual([200, 400]);
      expect(await bookedSeatsOf(scheduleId)).toBe(20);
    });

    it('khách không hủy được đơn đã xác nhận', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      await patchStatus(bookingId, 'confirmed').expect(200);
      const res = await asCustomer(http().patch(`/bookings/${bookingId}/cancel`));
      expect(res.status).toBe(400);
      expect(await bookedSeatsOf(scheduleId)).toBe(21);
    });

    it('duyệt biên lai (approved) trên đơn không còn chờ duyệt trả 400', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      const uploaded = await upload(bookingId);
      expect(uploaded.status).toBe(201);
      await patchStatus(bookingId, 'rejected').expect(200);

      const proofId = uploaded.body.id as string;
      const review = await asAdmin(
        http().patch(`/payment-proofs/${proofId}/review`).send({ reviewStatus: 'approved' }),
      );
      expect(review.status).toBe(400);
      const rows = await dataSource.query(`SELECT status FROM bookings WHERE id=$1`, [bookingId]);
      expect(rows[0].status).toBe('rejected');
    });
  });

  describe('Đặt tour theo ngày khởi hành', () => {
    it('lịch có ngày khởi hành đã qua (giờ VN) bị từ chối 400 "Lịch khởi hành đã qua"', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), -1), 0);
      const res = await asCustomer(
        http().post('/bookings').send({ tourScheduleId: scheduleId, details: people(1) }),
      );
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Lịch khởi hành đã qua');
      expect(await bookedSeatsOf(scheduleId)).toBe(0);
    });

    it('lịch khởi hành hôm nay (giờ VN) vẫn đặt được', async () => {
      const scheduleId = await createSchedule(vnToday(), 0);
      const res = await asCustomer(
        http().post('/bookings').send({ tourScheduleId: scheduleId, details: people(1) }),
      );
      expect(res.status).toBe(201);
      expect(await bookedSeatsOf(scheduleId)).toBe(1);
    });

    it('ghi chú đơn quá 1000 ký tự bị từ chối bằng tiếng Việt, ghi chú toàn dấu cách được cắt về rỗng', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 5), 0);
      const tooLong = await asCustomer(
        http()
          .post('/bookings')
          .send({ tourScheduleId: scheduleId, details: people(1), note: 'x'.repeat(5000) }),
      );
      expect(tooLong.status).toBe(400);
      expect(JSON.stringify(tooLong.body.message)).toContain('Ghi chú không quá 1000 ký tự');
      expect(await bookedSeatsOf(scheduleId)).toBe(0);

      const blank = await asCustomer(
        http()
          .post('/bookings')
          .send({ tourScheduleId: scheduleId, details: people(1), note: '     ' }),
      );
      expect(blank.status).toBe(201);
      expect(blank.body.note).toBe('');

      const badName = await asCustomer(
        http()
          .post('/bookings')
          .send({
            tourScheduleId: scheduleId,
            details: [{ passengerName: '   ', passengerType: 'adult' }],
          }),
      );
      expect(badName.status).toBe(400);
      expect(JSON.stringify(badName.body.message)).toContain('Tên hành khách không được để trống');
    });

    it('lưu và trả lại ghi chú đơn cùng thông tin tài khoản người đặt cho admin', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 5), 0);
      const bookingId = await createBooking(scheduleId, 1);
      const res = await asAdmin(http().get(`/bookings/${bookingId}`));
      expect(res.status).toBe(200);
      expect(res.body.note).toBe('FIX-A-ghi chu');
      expect(res.body.user.email).toBe('customer@test.com');
      expect(res.body.user.fullName).toBeTruthy();
      expect(res.body.user.passwordHash).toBeUndefined();
    });
  });

  describe('Biên lai thanh toán', () => {
    it('đơn đang chờ duyệt: khách tải lên và ghi đè biên lai được', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      expect((await upload(bookingId)).status).toBe(201);
      expect((await upload(bookingId)).status).toBe(201);
    });

    it.each(['confirmed', 'completed', 'rejected', 'cancelled'])(
      'khách tải biên lai cho đơn %s trả 400',
      async (target) => {
        const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
        const bookingId = await createBooking(scheduleId, 1);
        const proof = await upload(bookingId);
        expect(proof.status).toBe(201);
        const originalUrl = proof.body.imageUrl as string;

        if (target === 'confirmed') {
          await patchStatus(bookingId, 'confirmed').expect(200);
        } else if (target === 'completed') {
          await patchStatus(bookingId, 'confirmed').expect(200);
          await patchStatus(bookingId, 'completed').expect(200);
        } else {
          await patchStatus(bookingId, target).expect(200);
        }

        const res = await upload(bookingId);
        expect(res.status).toBe(400);
        expect(typeof res.body.message).toBe('string');
        expect(res.body.message).toMatch(/[ăâêôơưđ]/i);

        const rows = await dataSource.query(
          `SELECT "imageUrl" FROM payment_proofs WHERE "bookingId"=$1`,
          [bookingId],
        );
        expect(rows[0].imageUrl).toBe(originalUrl);
      },
    );
  });

  describe('Lọc đơn theo ngày giờ Việt Nam', () => {
    it('from=to=2026-12-01 lấy đơn 00:30 và 23:30 giờ VN ngày 1/12, bỏ đơn 30/11 23:59 và 2/12 00:00', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 20), 0, 100);
      const ids = {
        vn0030: await createBooking(scheduleId, 1),
        vn2330: await createBooking(scheduleId, 1),
        prevDay: await createBooking(scheduleId, 1),
        nextDay: await createBooking(scheduleId, 1),
      };
      // 2026-12-01 00:30 VN = 2026-11-30T17:30Z ... Giờ VN = UTC+7, nên các mốc tuyệt đối dưới đây.
      const instants: Record<keyof typeof ids, string> = {
        vn0030: '2026-11-30T17:30:00.000Z',
        vn2330: '2026-12-01T16:30:00.000Z',
        prevDay: '2026-11-30T16:59:00.000Z',
        nextDay: '2026-12-01T17:00:00.000Z',
      };
      for (const key of Object.keys(ids) as (keyof typeof ids)[]) {
        // Truyền Date để driver pg lưu cùng quy ước múi giờ với cột createdAt do TypeORM ghi.
        await dataSource.query(`UPDATE bookings SET "createdAt"=$1 WHERE id=$2`, [
          new Date(instants[key]),
          ids[key],
        ]);
      }

      const res = await asAdmin(http().get('/bookings').query({ from: '2026-12-01', to: '2026-12-01', tourId }));
      expect(res.status).toBe(200);
      const found = new Set((res.body.items as { id: string }[]).map((b) => b.id));
      expect(found.has(ids.vn0030)).toBe(true);
      expect(found.has(ids.vn2330)).toBe(true);
      expect(found.has(ids.prevDay)).toBe(false);
      expect(found.has(ids.nextDay)).toBe(false);
    });

    it('from sau to trả 400 bằng tiếng Việt', async () => {
      const res = await asAdmin(http().get('/bookings').query({ from: '2026-12-05', to: '2026-12-01' }));
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc');
    });

    it('ngày không đúng định dạng trả 400', async () => {
      const res = await asAdmin(http().get('/bookings').query({ from: '01/12/2026' }));
      expect(res.status).toBe(400);
    });
  });

  describe('Phân trang và tìm kiếm danh sách đơn (staff/admin)', () => {
    it('trả {items, meta}; limit/page cắt đúng trang, đơn mới nhất trước, không trùng giữa các trang', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 15), 0, 100);
      const ids: string[] = [];
      for (let i = 0; i < 5; i++) ids.push(await createBooking(scheduleId, 1));

      const page1 = await asAdmin(http().get('/bookings').query({ tourId, limit: 2, page: 1 }));
      expect(page1.status).toBe(200);
      expect(page1.body.meta.limit).toBe(2);
      expect(page1.body.meta.page).toBe(1);
      expect(page1.body.meta.total).toBeGreaterThanOrEqual(5);
      expect(page1.body.meta.totalPages).toBe(Math.ceil(page1.body.meta.total / 2));
      expect(page1.body.items).toHaveLength(2);
      // Mỗi đơn vẫn kèm đủ hành khách (phân trang không được cắt mất quan hệ 1-nhiều).
      expect(page1.body.items[0].details.length).toBeGreaterThan(0);

      const page2 = await asAdmin(http().get('/bookings').query({ tourId, limit: 2, page: 2 }));
      expect(page2.status).toBe(200);
      const p1 = (page1.body.items as { id: string }[]).map((b) => b.id);
      const p2 = new Set((page2.body.items as { id: string }[]).map((b) => b.id));
      expect(p1.filter((id) => p2.has(id))).toEqual([]);
      // Đơn tạo sau cùng nằm đầu trang 1.
      expect(p1[0]).toBe(ids[4]);
    });

    it('không truyền page/limit thì mặc định trang 1, 10 đơn/trang', async () => {
      const res = await asAdmin(http().get('/bookings'));
      expect(res.status).toBe(200);
      expect(res.body.meta.page).toBe(1);
      expect(res.body.meta.limit).toBe(10);
      expect(res.body.items.length).toBeLessThanOrEqual(10);
    });

    it('limit quá 100 hoặc page < 1 trả 400', async () => {
      expect((await asAdmin(http().get('/bookings').query({ limit: 101 }))).status).toBe(400);
      expect((await asAdmin(http().get('/bookings').query({ page: 0 }))).status).toBe(400);
    });

    it('lọc status + đếm qua meta.total (chuông đơn chờ duyệt dùng cách này)', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 15), 0, 100);
      const confirmedId = await createBooking(scheduleId, 1);
      await patchStatus(confirmedId, 'confirmed').expect(200);
      const res = await asAdmin(http().get('/bookings').query({ tourId, status: 'confirmed', limit: 1 }));
      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
      expect((res.body.items as { status: string }[]).every((b) => b.status === 'confirmed')).toBe(true);
    });

    it('search tìm theo mã đơn (không phân biệt hoa thường)', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 15), 0, 100);
      const bookingId = await createBooking(scheduleId, 1);
      const rows = await dataSource.query(`SELECT "bookingCode" FROM bookings WHERE id=$1`, [bookingId]);
      const code = rows[0].bookingCode as string;
      const res = await asAdmin(http().get('/bookings').query({ search: code.toLowerCase() }));
      expect(res.status).toBe(200);
      expect((res.body.items as { id: string }[]).map((b) => b.id)).toEqual([bookingId]);
    });
  });

  describe('Duyệt / từ chối biên lai (FR-23)', () => {
    const review = (proofId: string, reviewStatus: string) =>
      asAdmin(http().patch(`/payment-proofs/${proofId}/review`).send({ reviewStatus }));

    it('biên lai hợp lệ: biên lai approved và đơn chuyển sang confirmed, chỗ giữ nguyên', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 2);
      const proof = await upload(bookingId);
      const res = await review(proof.body.id as string, 'approved');
      expect(res.status).toBe(200);
      expect(res.body.reviewStatus).toBe('approved');
      const rows = await dataSource.query(`SELECT status FROM bookings WHERE id=$1`, [bookingId]);
      expect(rows[0].status).toBe('confirmed');
      expect(await bookedSeatsOf(scheduleId)).toBe(22);
    });

    it('biên lai không hợp lệ: đơn vẫn chờ duyệt, khách tải lại được và biên lai về pending', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      const proof = await upload(bookingId);
      const res = await review(proof.body.id as string, 'rejected');
      expect(res.status).toBe(200);
      expect(res.body.reviewStatus).toBe('rejected');
      const rows = await dataSource.query(`SELECT status FROM bookings WHERE id=$1`, [bookingId]);
      expect(rows[0].status).toBe('pending');

      // Khách thấy trạng thái biên lai trong lịch sử đơn của mình.
      const mine = await asCustomer(http().get('/bookings/me'));
      const item = (mine.body as { id: string; paymentProof: { reviewStatus: string } | null }[]).find(
        (b) => b.id === bookingId,
      );
      expect(item?.paymentProof?.reviewStatus).toBe('rejected');

      const again = await upload(bookingId);
      expect(again.status).toBe(201);
      expect(again.body.reviewStatus).toBe('pending');
    });

    it('từ chối biên lai của đơn không còn chờ duyệt trả 400, biên lai giữ nguyên', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      const proof = await upload(bookingId);
      await patchStatus(bookingId, 'rejected').expect(200);
      const res = await review(proof.body.id as string, 'rejected');
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/[ăâêôơưđ]/i);
      const rows = await dataSource.query(`SELECT "reviewStatus" FROM payment_proofs WHERE id=$1`, [
        proof.body.id,
      ]);
      expect(rows[0].reviewStatus).toBe('pending');
    });

    it('duyệt thẳng đơn (PATCH status confirmed) cũng đánh dấu biên lai đang chờ là approved', async () => {
      const scheduleId = await createSchedule(addDays(vnToday(), 10), 20);
      const bookingId = await createBooking(scheduleId, 1);
      const proof = await upload(bookingId);
      await patchStatus(bookingId, 'confirmed').expect(200);
      const rows = await dataSource.query(`SELECT "reviewStatus" FROM payment_proofs WHERE id=$1`, [
        proof.body.id,
      ]);
      expect(rows[0].reviewStatus).toBe('approved');
    });
  });
});
