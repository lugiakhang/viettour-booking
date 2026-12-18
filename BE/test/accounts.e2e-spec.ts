import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { randomUUID } from 'node:crypto';
import { AppModule } from './../src/app.module.js';

/**
 * SCRUM-109 (Task C) — tài khoản, phân quyền, giới hạn tần suất.
 * Chạy request thật vào toàn bộ AppModule + DB `.env` hiện tại (DB nhân bản của agent C).
 */
async function createApp(): Promise<INestApplication<App>> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleFixture.createNestApplication<INestApplication<App>>();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
  return app;
}

describe('Giới hạn tần suất đăng nhập (accounts e2e)', () => {
  let app: INestApplication<App>;

  // App riêng => bộ đếm Throttler (in-memory) riêng, không dính các lần đăng nhập ở describe khác.
  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('đăng nhập sai quá 5 lần/phút: lần 6 trả 429 với message tiếng Việt chứa "thử lại" và có Retry-After', async () => {
    const statuses: number[] = [];
    let last: request.Response | undefined;
    for (let i = 0; i < 6; i++) {
      last = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'fix-c-rate-limit@example.com', password: 'sai-mat-khau' });
      statuses.push(last.status);
    }
    expect(statuses.slice(0, 5).every((s) => s === 401)).toBe(true);
    expect(statuses[5]).toBe(429);
    expect(last!.body.message).toContain('thử lại');
    expect(last!.body.message).not.toContain('ThrottlerException');
    expect(last!.body.message).not.toContain('Too Many Requests');
    expect(Number(last!.headers['retry-after'])).toBeGreaterThan(0);
  });
});

describe('Phân quyền và khóa tài khoản (accounts e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let staffToken: string;
  const createdUserIds: string[] = [];

  const login = async (email: string) => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ email, password: 'Test@123' });
    expect(res.status).toBe(201);
    return res.body.accessToken as string;
  };

  const registerUser = async () => {
    const email = `fix-c-${randomUUID().slice(0, 8)}@example.com`;
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ fullName: 'FIX-C E2E', email, password: 'Test@123' });
    expect(res.status).toBe(201);
    createdUserIds.push(res.body.user.id);
    return { id: res.body.user.id as string, token: res.body.accessToken as string };
  };

  beforeAll(async () => {
    app = await createApp();
    adminToken = await login('admin@test.com');
    staffToken = await login('staff@test.com');
  });

  afterAll(async () => {
    for (const id of createdUserIds) {
      await request(app.getHttpServer()).delete(`/users/${id}`).set('Authorization', `Bearer ${adminToken}`);
    }
    await app.close();
  });

  describe('Staff gọi API chỉ dành cho admin', () => {
    const cases: Array<[string, string, string]> = [
      ['GET', '/reports/revenue', 'doanh thu'],
      ['GET', '/users', 'danh sách tài khoản'],
      ['GET', '/contact-messages', 'tin nhắn liên hệ'],
      ['PATCH', '/payment-config', 'cấu hình thanh toán'],
    ];
    it.each(cases)('%s %s (%s) trả 403 với message tiếng Việt', async (method, path) => {
      const req = method === 'GET' ? request(app.getHttpServer()).get(path) : request(app.getHttpServer()).patch(path);
      const res = await req.set('Authorization', `Bearer ${staffToken}`).send(method === 'GET' ? undefined : {});
      expect(res.status).toBe(403);
      expect(res.body.message).toBe('Bạn không có quyền thực hiện thao tác này');
      expect(res.body.message).not.toContain('Forbidden');
    });
  });

  describe('Khóa / mở khóa tài khoản', () => {
    it('hai PATCH isActive=false song song đều trả 200 và kết quả cuối là false; sau đó isActive=true -> true', async () => {
      const u = await registerUser();
      const send = (isActive: boolean) =>
        request(app.getHttpServer())
          .patch(`/users/${u.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isActive });

      const [r1, r2] = await Promise.all([send(false), send(false)]);
      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);
      expect(r1.body.isActive).toBe(false);
      expect(r2.body.isActive).toBe(false);
      const afterLock = await request(app.getHttpServer())
        .get(`/users/${u.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(afterLock.body.isActive).toBe(false);

      const unlock = await send(true);
      expect(unlock.status).toBe(200);
      expect(unlock.body.isActive).toBe(true);
      const afterUnlock = await request(app.getHttpServer())
        .get(`/users/${u.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(afterUnlock.body.isActive).toBe(true);
    });

    it('phản hồi của PATCH luôn là trạng thái SAU khi lưu, kể cả khi hai yêu cầu ngược nhau chạy song song', async () => {
      const u = await registerUser();
      const send = (isActive: boolean) =>
        request(app.getHttpServer())
          .patch(`/users/${u.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isActive });
      const [rLock, rUnlock] = await Promise.all([send(false), send(true)]);
      expect(rLock.status).toBe(200);
      expect(rUnlock.status).toBe(200);
      // mỗi phản hồi phải phản ánh đúng giá trị mà chính yêu cầu đó vừa ghi, không phải trạng thái cũ
      expect(rLock.body.isActive).toBe(false);
      expect(rUnlock.body.isActive).toBe(true);
    });

    it('đổi role và khóa song song không làm mất thay đổi nào', async () => {
      const u = await registerUser();
      const patch = (body: object) =>
        request(app.getHttpServer())
          .patch(`/users/${u.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(body);
      const [a, b] = await Promise.all([patch({ role: 'staff' }), patch({ isActive: false })]);
      expect(a.status).toBe(200);
      expect(b.status).toBe(200);
      const final = await request(app.getHttpServer())
        .get(`/users/${u.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(final.body.role).toBe('staff');
      expect(final.body.isActive).toBe(false);
    });

    it('tài khoản vừa bị khóa dùng lại token cũ gọi /auth/me -> 401', async () => {
      const u = await registerUser();
      const before = await request(app.getHttpServer()).get('/auth/me').set('Authorization', `Bearer ${u.token}`);
      expect(before.status).toBe(200);
      await request(app.getHttpServer())
        .patch(`/users/${u.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);
      const after = await request(app.getHttpServer()).get('/auth/me').set('Authorization', `Bearer ${u.token}`);
      expect(after.status).toBe(401);
    });
  });
});
