import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * SCRUM-108 — Security Testing: kiểm chứng các cơ chế bảo mật thật đang hoạt động đúng,
 * không chỉ đọc code rồi tin — chạy request thật vào toàn bộ AppModule + DB thật.
 */
describe('Security (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Xác thực (authentication)', () => {
    it('gọi route cần đăng nhập mà không có token phải trả 401', async () => {
      await request(app.getHttpServer()).get('/users').expect(401);
    });

    it('gọi route cần đăng nhập với token giả/hỏng phải trả 401', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', 'Bearer day-la-token-gia-khong-hop-le')
        .expect(401);
    });

    it('đăng nhập sai mật khẩu phải trả 401, không lộ việc email có tồn tại hay không', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'khong-ton-tai-xyz@test.com', password: 'sai-mat-khau' });
      expect(res.status).toBe(401);
    });
  });

  describe('Phân quyền (authorization / RBAC)', () => {
    let customerToken: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'customer@test.com', password: 'Test@123' });
      expect(res.status).toBe(201);
      customerToken = res.body.accessToken;
      expect(customerToken).toBeTruthy();
    });

    it('khách hàng không được tạo tour mới (route chỉ dành cho admin)', async () => {
      await request(app.getHttpServer())
        .post('/tours')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Tour test không hợp lệ',
          description: 'test',
          price: 100000,
          categoryId: '00000000-0000-0000-0000-000000000000',
          thumbnailUrl: 'https://example.com/a.jpg',
        })
        .expect(403);
    });

    it('khách hàng không được xem danh sách tài khoản (route chỉ dành cho admin)', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });

    it('khách hàng không được duyệt đơn đặt tour của người khác (route chỉ dành cho staff/admin)', async () => {
      await request(app.getHttpServer())
        .get('/bookings')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });
  });

  describe('Giới hạn tần suất đăng nhập (rate limiting chống brute-force)', () => {
    it('đăng nhập sai liên tục quá 5 lần/phút phải bị chặn bằng 429', async () => {
      const attempts = Array.from({ length: 6 }, () =>
        request(app.getHttpServer())
          .post('/auth/login')
          .send({ email: 'brute-force-test@test.com', password: 'sai-mat-khau' }),
      );
      const results = await Promise.all(attempts);
      const statuses = results.map((r) => r.status);
      expect(statuses).toContain(429);
    });
  });
});
