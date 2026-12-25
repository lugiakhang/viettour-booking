import { Test, TestingModule } from '@nestjs/testing';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join, basename } from 'node:path';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { serveUploads } from './../src/common/static-uploads.js';
import { vnToday } from './../src/common/vn-day-range.js';

vi.setConfig({ testTimeout: 30000, hookTimeout: 60000 });

/** Kiểm các lỗi sau đợt test tay 24/12/2026. Dữ liệu tạo ra có tiền tố FINAL-. */

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const addDays = (day: string, days: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const addYears = (day: string, years: number) => `${Number(day.slice(0, 4)) + years}${day.slice(4)}`;

describe('Sửa lỗi QA cuối (e2e)', () => {
  let app: NestExpressApplication;
  let dataSource: DataSource;
  let tourId: string;
  const stamp = Date.now();
  const tokens: Record<'admin' | 'staff' | 'customer' | 'other', string> = {
    admin: '',
    staff: '',
    customer: '',
    other: '',
  };
  let otherId: string;
  const uploaded: string[] = [];
  // Lịch khởi hành cố định ngày 15 (tránh 29/02 khi cộng trừ năm).
  const departure = `${Number(vnToday().slice(0, 4)) + 1}-06-15`;

  const http = () => request(app.getHttpServer());
  const as = (who: keyof typeof tokens, r: request.Test) =>
    r.set('Authorization', `Bearer ${tokens[who]}`);

  async function createSchedule(date = departure, bookedSeats = 0, maxSeats = 40, tour = tourId) {
    const rows = await dataSource.query(
      `INSERT INTO tour_schedules ("tourId","departureDate","maxSeats","bookedSeats") VALUES ($1,$2,$3,$4) RETURNING id`,
      [tour, date, maxSeats, bookedSeats],
    );
    return rows[0].id as string;
  }

  async function createTour(name: string) {
    const category = await dataSource.query(`SELECT id FROM categories LIMIT 1`);
    const rows = await dataSource.query(
      `INSERT INTO tours (name, description, price, "categoryId", status)
       VALUES ($1,$2,$3,$4,'active') RETURNING id`,
      [name, 'FINAL- tour kiểm thử', 1000000, category[0].id],
    );
    return rows[0].id as string;
  }

  const book = (scheduleId: string, details: object[], extra: object = {}) =>
    as('customer', http().post('/bookings')).send({ tourScheduleId: scheduleId, details, ...extra });

  const adult = (dob?: string) => ({
    passengerName: 'FINAL-Người Lớn',
    passengerType: 'adult',
    passengerDob: dob,
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    serveUploads(app);
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
    dataSource = app.get(DataSource);

    // Ký token trực tiếp để không chạm giới hạn 5 lần/phút của /auth/login.
    const jwt = app.get(JwtService, { strict: false });
    const otherRows = await dataSource.query(
      `INSERT INTO users ("fullName", email, "passwordHash", role, "dateOfBirth")
       VALUES ('FINAL-Khách khác', $1, 'x', 'customer', '1995-08-15') RETURNING id`,
      [`final-other-${stamp}@test.com`],
    );
    otherId = otherRows[0].id;
    for (const who of ['admin', 'staff', 'customer'] as const) {
      const [u] = await dataSource.query(`SELECT id, email, role FROM users WHERE email = $1`, [
        `${who}@test.com`,
      ]);
      tokens[who] = jwt.sign({ sub: u.id, email: u.email, role: u.role });
    }
    tokens.other = jwt.sign({ sub: otherId, email: `final-other-${stamp}@test.com`, role: 'customer' });
    tourId = await createTour(`FINAL-Tour ${stamp}`);
  });

  afterAll(async () => {
    for (const url of uploaded) {
      await unlink(join(process.cwd(), url)).catch(() => undefined);
    }
    await app.close();
  });

  describe('A4 — thông tin người đặt', () => {
    it('lưu và trả đủ tên, SĐT (đã chuẩn hóa), email; tìm được theo tên người đặt', async () => {
      const scheduleId = await createSchedule();
      const name = `FINAL-Đặt Hộ ${stamp}`;
      const res = await book(scheduleId, [adult()], {
        contactName: `  ${name} `,
        contactPhone: '0911 222-333',
        contactEmail: 'final-dat-ho@example.com',
      });
      expect(res.status).toBe(201);

      const list = await as('staff', http().get('/bookings').query({ search: name }));
      expect(list.status).toBe(200);
      expect(list.body.items).toHaveLength(1);
      expect(list.body.items[0]).toMatchObject({
        contactName: name,
        contactPhone: '0911222333',
        contactEmail: 'final-dat-ho@example.com',
      });
    });

    it('không gửi liên hệ vẫn tạo được đơn', async () => {
      const res = await book(await createSchedule(), [adult()]);
      expect(res.status).toBe(201);
      expect(res.body.contactName).toBeNull();
    });

    it.each([{ contactPhone: '12345' }, { contactPhone: 'abc' }, { contactEmail: 'khong-phai' }])(
      'liên hệ sai định dạng %j -> 400',
      async (extra) => {
        const res = await book(await createSchedule(), [adult()], extra);
        expect(res.status).toBe(400);
      },
    );
  });

  describe('B4 — SĐT, ngày sinh, tuổi', () => {
    it('đăng ký SĐT sai -> 400 tiếng Việt', async () => {
      const res = await http().post('/auth/register').send({
        fullName: 'FINAL-SĐT',
        email: `final-sdt-${stamp}@test.com`,
        password: 'Test@123',
        phone: '12345',
      });
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body.message)).toContain('Số điện thoại không hợp lệ');
    });

    it('hồ sơ: SĐT sai và ngày sinh tương lai -> 400; để trống SĐT được; SĐT đúng được chuẩn hóa', async () => {
      const patch = (body: object) => as('other', http().patch('/users/me')).send(body);
      expect((await patch({ phone: '12345' })).status).toBe(400);
      expect((await patch({ dateOfBirth: addDays(vnToday(), 1) })).status).toBe(400);
      expect((await patch({ phone: '' })).status).toBe(200);
      const ok = await patch({ phone: '0912 345 678' });
      expect(ok.status).toBe(200);
      expect(ok.body.phone).toBe('0912345678');
    });

    it('hành khách có ngày sinh tương lai -> 400', async () => {
      const res = await book(await createSchedule(), [
        adult(),
        { passengerName: 'FINAL-Bé Mai Sau', passengerType: 'infant', passengerDob: addDays(vnToday(), 2) },
      ]);
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body.message)).toContain('tương lai');
    });

    it.each([
      ['adult', addYears(departure, -11), 'người lớn mới 11 tuổi'],
      ['child', addYears(departure, -36), 'trẻ em 36 tuổi'],
      ['child', addYears(departure, -1), 'trẻ em 1 tuổi'],
      ['infant', addYears(departure, -5), 'em bé 5 tuổi'],
    ])('loại %s với ngày sinh %s (%s) -> 400 kèm tên', async (type, dob) => {
      const scheduleId = await createSchedule();
      const res = await book(scheduleId, [
        adult(),
        { passengerName: 'FINAL-Lệch Tuổi', passengerType: type, passengerDob: dob },
      ]);
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('FINAL-Lệch Tuổi');
    });

    it('đúng ranh giới tính tại ngày khởi hành: người lớn tròn 12, trẻ em tròn 2 -> 201', async () => {
      const res = await book(await createSchedule(), [
        adult(addYears(departure, -12)),
        { passengerName: 'FINAL-Bé 2', passengerType: 'child', passengerDob: addYears(departure, -2) },
      ]);
      expect(res.status).toBe(201);
    });
  });

  describe('A6 — quên mật khẩu', () => {
    it('response không có resetToken; mã trong DB vẫn đặt lại được', async () => {
      const email = `final-reset-${stamp}@test.com`;
      await http().post('/auth/register').send({ fullName: 'FINAL-Reset', email, password: 'Test@123' }).expect(201);
      const res = await http().post('/auth/forgot-password').send({ email });
      expect(res.status).toBe(201);
      expect(res.body.resetToken).toBeUndefined();
      const [row] = await dataSource.query(`SELECT "resetToken" FROM users WHERE email = $1`, [email]);
      expect(JSON.stringify(res.body)).not.toContain(row.resetToken);
      await http()
        .post('/auth/reset-password')
        .send({ token: row.resetToken, newPassword: 'Moi@123456' })
        .expect(201);
    });
  });

  describe('B3 — email không phân biệt hoa thường', () => {
    it('đăng ký chữ hoa, đăng nhập chữ thường được; đăng ký lại khác hoa thường -> 409', async () => {
      const email = `Final-Abc${stamp}@X.com`;
      const reg = await http()
        .post('/auth/register')
        .send({ fullName: 'FINAL-Hoa', email, password: 'Test@123' });
      expect(reg.status).toBe(201);
      const login = await http()
        .post('/auth/login')
        .send({ email: `final-abc${stamp}@x.COM`, password: 'Test@123' });
      expect(login.status).toBe(201);
      const again = await http()
        .post('/auth/register')
        .send({ fullName: 'FINAL-Hoa', email: email.toUpperCase(), password: 'Test@123' });
      expect(again.status).toBe(409);
    });

    it('tài khoản cũ lưu chữ hoa trong DB vẫn đăng nhập được', async () => {
      const email = `final-cu${stamp}@x.com`;
      await http().post('/auth/register').send({ fullName: 'FINAL-Cũ', email, password: 'Test@123' }).expect(201);
      await dataSource.query(`UPDATE users SET email = $1 WHERE email = $2`, [email.toUpperCase(), email]);
      const login = await http().post('/auth/login').send({ email, password: 'Test@123' });
      expect(login.status).toBe(201);
    });
  });

  describe('B2 — lọc tour theo ngày khởi hành', () => {
    it('chỉ trả tour còn chỗ có lịch từ ngày đó; ngày sai -> 400', async () => {
      const name = `FINAL-Lọc ngày ${stamp}`;
      const open = await createTour(`${name} còn chỗ`);
      await createSchedule('2090-03-10', 0, 10, open);
      const full = await createTour(`${name} hết chỗ`);
      await createSchedule('2090-03-10', 10, 10, full);

      const find = (departureFrom: string) => http().get('/tours').query({ search: name, departureFrom });
      const hit = await find('2090-03-10');
      expect(hit.status).toBe(200);
      expect(hit.body.items.map((t: { id: string }) => t.id)).toEqual([open]);
      expect(hit.body.meta.total).toBe(1);
      expect((await find('2090-03-11')).body.items).toHaveLength(0);
      for (const bad of ['2026-02-31', 'abc', '20/05/2028']) {
        expect((await find(bad)).status).toBe(400);
      }
    });
  });

  describe('B6 + C9 — ảnh biên lai', () => {
    const upload = (bookingId: string, filename = 'FINAL-proof.png') =>
      as('customer', http().post(`/bookings/${bookingId}/payment-proof`)).attach('file', PNG_1PX, {
        filename,
        contentType: 'image/png',
      });

    it('chỉ chủ đơn và nhân viên xem được; link tĩnh cũ 404', async () => {
      const booking = await book(await createSchedule(), [adult()]);
      const id = booking.body.id as string;
      const up = await upload(id);
      expect(up.status).toBe(201);
      uploaded.push(up.body.imageUrl);
      const url = `/bookings/${id}/payment-proof/image`;
      expect((await http().get(url)).status).toBe(401);
      expect((await as('other', http().get(url))).status).toBe(403);
      for (const who of ['customer', 'staff', 'admin'] as const) {
        const res = await as(who, http().get(url));
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toBe('image/png');
        expect(Buffer.compare(res.body as Buffer, PNG_1PX)).toBe(0);
      }
      const file = basename(up.body.imageUrl as string);
      expect((await http().get(`/uploads/payment-proofs/${file}`)).status).toBe(404);
      expect((await http().get(`/uploads/%70ayment-proofs/${file}`)).status).toBe(404);
      expect((await http().get(`/uploads/avatars/..%2Fpayment-proofs/${file}`)).status).not.toBe(200);
    });

    it('file đuôi lạ không được trả về dưới dạng HTML; thiếu file -> 404', async () => {
      const booking = await book(await createSchedule(), [adult()]);
      const id = booking.body.id as string;
      const up = await upload(id, 'FINAL-x.html');
      uploaded.push(up.body.imageUrl);
      const url = `/bookings/${id}/payment-proof/image`;
      const res = await as('staff', http().get(url));
      expect(res.headers['content-type']).toBe('application/octet-stream');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      await unlink(join(process.cwd(), up.body.imageUrl));
      expect((await as('staff', http().get(url))).status).toBe(404);
    });

    it('tải lại biên lai: uploadedAt mới hơn, file cũ bị xóa', async () => {
      const booking = await book(await createSchedule(), [adult()]);
      const id = booking.body.id as string;
      const first = await upload(id);
      uploaded.push(first.body.imageUrl);
      const read = async () =>
        (await dataSource.query(`SELECT "uploadedAt" FROM payment_proofs WHERE "bookingId" = $1`, [id]))[0]
          .uploadedAt as Date;
      const before = await read();
      await new Promise((r) => setTimeout(r, 1100));
      const second = await upload(id);
      expect(second.status).toBe(201);
      uploaded.push(second.body.imageUrl);
      expect((await read()).getTime()).toBeGreaterThan(before.getTime());
      expect(existsSync(join(process.cwd(), first.body.imageUrl))).toBe(false);
      expect(existsSync(join(process.cwd(), second.body.imageUrl))).toBe(true);
    });
  });

  describe('C5 — đơn đã đánh giá', () => {
    it('/bookings/me và chi tiết đơn có hasReview', async () => {
      const booking = await book(await createSchedule(), [adult()]);
      const id = booking.body.id as string;
      await dataSource.query(`UPDATE bookings SET status = 'completed' WHERE id = $1`, [id]);
      const flag = async () => {
        const res = await as('customer', http().get('/bookings/me'));
        return (res.body as { id: string; hasReview: boolean }[]).find((b) => b.id === id)?.hasReview;
      };
      expect(await flag()).toBe(false);
      await as('customer', http().post('/reviews'))
        .send({ bookingId: id, rating: 5, comment: 'FINAL- chuyến đi rất vui' })
        .expect(201);
      expect(await flag()).toBe(true);
      expect((await as('customer', http().get(`/bookings/${id}`))).body.hasReview).toBe(true);
    });
  });

  describe('C8 — khóa tài khoản không làm lệch ngày sinh trả về', () => {
    it('PATCH /users/:id trả đúng dateOfBirth', async () => {
      await dataSource.query(`UPDATE users SET "dateOfBirth" = '1995-08-15' WHERE id = $1`, [otherId]);
      const res = await as('admin', http().patch(`/users/${otherId}`)).send({ isActive: false });
      expect(res.status).toBe(200);
      expect(res.body.isActive).toBe(false);
      expect(res.body.dateOfBirth).toBe('1995-08-15');
      expect(res.body.passwordHash).toBeUndefined();
    });
  });

  describe('Lịch trình từng ngày của tour', () => {
    const days = [
      { title: 'Đón khách', description: 'Khởi hành từ TP.HCM' },
      { title: '  Tham quan  ', description: '' },
    ];
    const base = async () => {
      const [category] = await dataSource.query(`SELECT id FROM categories LIMIT 1`);
      return { name: `FINAL-Lịch trình ${stamp}`, description: 'FINAL-', price: 1000000, categoryId: category.id };
    };

    it('admin lưu được, trang chi tiết công khai trả đúng thứ tự ngày', async () => {
      const created = await as('admin', http().post('/tours')).send({ ...(await base()), itinerary: days });
      expect(created.status).toBe(201);
      const url = `/tours/${created.body.id}`;
      const expected = [days[0], { title: 'Tham quan', description: '' }];
      expect((await http().get(url)).body.itinerary).toEqual(expected);

      // Sửa phần khác của tour không làm mất lịch trình.
      await as('admin', http().patch(url)).send({ price: 2000000 }).expect(200);
      expect((await http().get(url)).body.itinerary).toEqual(expected);

      await as('admin', http().patch(url)).send({ itinerary: [days[0]] }).expect(200);
      expect((await http().get(url)).body.itinerary).toEqual([days[0]]);
      await as('admin', http().patch(url)).send({ itinerary: [] }).expect(200);
      expect((await http().get(url)).body.itinerary).toEqual([]);
    });

    it('ngày thiếu tiêu đề hoặc quá 30 ngày -> 400 tiếng Việt', async () => {
      const blank = await as('admin', http().post('/tours')).send({
        ...(await base()),
        itinerary: [{ title: '   ', description: 'x' }],
      });
      expect(blank.status).toBe(400);
      expect(JSON.stringify(blank.body.message)).toContain('Tiêu đề ngày không được để trống');
      const many = await as('admin', http().post('/tours')).send({
        ...(await base()),
        itinerary: Array.from({ length: 31 }, () => days[0]),
      });
      expect(many.status).toBe(400);
      expect(JSON.stringify(many.body.message)).toContain('Tối đa 30 ngày');
    });

    it('tour cũ chưa có lịch trình trả null, không lỗi', async () => {
      const res = await http().get(`/tours/${tourId}`);
      expect(res.status).toBe(200);
      expect(res.body.itinerary).toBeNull();
    });
  });

  describe('Xóa tài khoản đã phát sinh dữ liệu', () => {
    it('có đơn đặt -> 400 tiếng Việt, tài khoản còn nguyên', async () => {
      const [customer] = await dataSource.query(`SELECT id FROM users WHERE email = 'customer@test.com'`);
      await book(await createSchedule(), [adult()]).expect(201);
      const res = await as('admin', http().delete(`/users/${customer.id}`));
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('khóa tài khoản');
      expect(await dataSource.query(`SELECT 1 FROM users WHERE id = $1`, [customer.id])).toHaveLength(1);
    });

    it('chưa có dữ liệu -> xóa được', async () => {
      const [fresh] = await dataSource.query(
        `INSERT INTO users ("fullName", email, "passwordHash", role)
         VALUES ('FINAL-Xóa', $1, 'x', 'customer') RETURNING id`,
        [`final-delete-${stamp}@test.com`],
      );
      await as('admin', http().delete(`/users/${fresh.id}`)).expect(200);
      expect(await dataSource.query(`SELECT 1 FROM users WHERE id = $1`, [fresh.id])).toHaveLength(0);
    });
  });
});
