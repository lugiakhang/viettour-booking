import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * SCRUM-109 (Task D) — kiểm chứng validate + chống trùng + phân trang + chatbot cho nhóm
 * danh mục, liên hệ, thanh toán, chatbot. Chạy request thật vào AppModule + DB thật (DB nhân bản).
 * Dữ liệu tạo ra có tiền tố FIX-D- và được dọn trong afterAll; cấu hình thanh toán/chatbot được
 * đọc trước và trả lại nguyên trạng.
 */

const DEFAULT_PROMPT =
  'Bạn là trợ lý tư vấn du lịch trong nước của VietTour. Hãy trả lời thân thiện, ngắn gọn bằng tiếng Việt.';

function messagesOf(res: { body: { message?: string | string[] } }): string {
  const m = res.body.message;
  return Array.isArray(m) ? m.join(' | ') : String(m ?? '');
}

describe('Content: danh mục, liên hệ, thanh toán, chatbot (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let adminToken: string;
  let originalPayment: Record<string, string>;
  let originalChatbot: { systemPrompt: string; apiKey: string | null };
  const createdCategoryIds: string[] = [];

  const auth = () => ({ Authorization: `Bearer ${adminToken}` });
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    // Giống src/main.ts
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    dataSource = app.get(DataSource);

    const login = await http()
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'Test@123' });
    expect(login.status).toBe(201);
    adminToken = login.body.accessToken;

    originalPayment = (await http().get('/payment-config').set(auth())).body;
    const rows = await dataSource.query(
      'SELECT "systemPrompt", "apiKey" FROM chatbot_configs LIMIT 1',
    );
    originalChatbot = rows[0] ?? { systemPrompt: DEFAULT_PROMPT, apiKey: null };
  });

  afterAll(async () => {
    for (const id of createdCategoryIds) {
      await dataSource.query('DELETE FROM categories WHERE id = $1', [id]);
    }
    await dataSource.query(`DELETE FROM categories WHERE name LIKE 'FIX-D-%'`);
    await dataSource.query(`DELETE FROM contact_messages WHERE "fullName" LIKE 'FIX-D-%'`);
    if (originalPayment?.bankBin) {
      await http()
        .patch('/payment-config')
        .set(auth())
        .send({
          bankBin: originalPayment.bankBin,
          bankName: originalPayment.bankName,
          accountNo: originalPayment.accountNo,
          accountName: originalPayment.accountName,
        });
    }
    if (originalChatbot) {
      await dataSource.query('UPDATE chatbot_configs SET "systemPrompt" = $1, "apiKey" = $2', [
        originalChatbot.systemPrompt,
        originalChatbot.apiKey,
      ]);
    }
    await app.close();
  });

  describe('Danh mục', () => {
    const create = (name: unknown, region = 'mien_bac') =>
      http().post('/categories').set(auth()).send({ name, region });

    it('tên toàn dấu cách bị từ chối 400', async () => {
      const res = await create('     ');
      expect(res.status).toBe(400);
      expect(messagesOf(res)).toContain('Tên danh mục không được để trống');
    });

    it('thiếu tên bị từ chối 400 bằng tiếng Việt', async () => {
      const res = await http().post('/categories').set(auth()).send({ region: 'mien_bac' });
      expect(res.status).toBe(400);
      expect(messagesOf(res)).toContain('Tên danh mục không được để trống');
    });

    it('tên 101 ký tự bị từ chối 400, đúng 100 ký tự thì được', async () => {
      const tooLong = await create('FIX-D-' + 'a'.repeat(95));
      expect(tooLong.status).toBe(400);
      expect(messagesOf(tooLong)).toContain('Tên danh mục không quá 100 ký tự');

      const ok = await create('FIX-D-' + 'b'.repeat(94));
      expect(ok.status).toBe(201);
      createdCategoryIds.push(ok.body.id);
      expect(ok.body.name.length).toBe(100);
    });

    it('tên được cắt dấu cách hai đầu khi lưu', async () => {
      const res = await create('   FIX-D-Trim   ');
      expect(res.status).toBe(201);
      createdCategoryIds.push(res.body.id);
      expect(res.body.name).toBe('FIX-D-Trim');
    });

    it('tên trùng (khác hoa thường, thừa dấu cách) trong cùng khu vực trả 409', async () => {
      const first = await create('FIX-D-Trùng Tên');
      expect(first.status).toBe(201);
      createdCategoryIds.push(first.body.id);

      const dup = await create('  fix-d-TRÙNG tên ');
      expect(dup.status).toBe(409);
      expect(messagesOf(dup)).toContain('Danh mục này đã tồn tại');
    });

    it('cùng tên nhưng khác khu vực thì được', async () => {
      const a = await create('FIX-D-Khác Vùng', 'mien_bac');
      const b = await create('FIX-D-Khác Vùng', 'mien_nam');
      expect(a.status).toBe(201);
      expect(b.status).toBe(201);
      createdCategoryIds.push(a.body.id, b.body.id);
    });

    it('hai POST cùng tên gửi song song: đúng một 201 và một 409', async () => {
      const results = await Promise.all([create('FIX-D-Song Song'), create('FIX-D-Song Song')]);
      const statuses = results.map((r) => r.status).sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);
      for (const r of results) if (r.status === 201) createdCategoryIds.push(r.body.id);
      const count = await dataSource.query(
        `SELECT COUNT(*)::int AS n FROM categories WHERE name = 'FIX-D-Song Song'`,
      );
      expect(count[0].n).toBe(1);
    });

    it('sửa tên thành tên toàn dấu cách / trùng danh mục khác bị từ chối; sửa hợp lệ được', async () => {
      const a = await create('FIX-D-Sửa A');
      const b = await create('FIX-D-Sửa B');
      createdCategoryIds.push(a.body.id, b.body.id);

      const blank = await http().patch(`/categories/${b.body.id}`).set(auth()).send({ name: '   ' });
      expect(blank.status).toBe(400);
      expect(messagesOf(blank)).toContain('Tên danh mục không được để trống');

      const dup = await http()
        .patch(`/categories/${b.body.id}`)
        .set(auth())
        .send({ name: 'fix-d-sửa a' });
      expect(dup.status).toBe(409);

      const same = await http()
        .patch(`/categories/${b.body.id}`)
        .set(auth())
        .send({ name: 'FIX-D-Sửa B' });
      expect(same.status).toBe(200);

      const ok = await http()
        .patch(`/categories/${b.body.id}`)
        .set(auth())
        .send({ name: 'FIX-D-Sửa B2' });
      expect(ok.status).toBe(200);
      expect(ok.body.name).toBe('FIX-D-Sửa B2');
    });

    it('xóa danh mục không có tour được; xóa danh mục có tour trả 400 tiếng Việt', async () => {
      const created = await create('FIX-D-Để Xóa');
      expect(created.status).toBe(201);
      const del = await http().delete(`/categories/${created.body.id}`).set(auth());
      expect(del.status).toBe(200);

      const withTour = await dataSource.query(
        `SELECT c.id FROM categories c JOIN tours t ON t."categoryId" = c.id LIMIT 1`,
      );
      if (withTour.length > 0) {
        const res = await http().delete(`/categories/${withTour[0].id}`).set(auth());
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Không thể xóa danh mục đang có tour');
      }
    });
  });

  describe('Liên hệ', () => {
    const valid = () => ({
      fullName: 'FIX-D-Khách',
      email: 'fix-d@example.com',
      phone: '0912345678',
      subject: 'Tư vấn tour',
      message: 'Nội dung liên hệ thử nghiệm',
    });
    const post = (override: Record<string, unknown>) =>
      http()
        .post('/contact-messages')
        .send({ ...valid(), ...override });

    it('gửi dữ liệu đúng trả 201; SĐT 0912345678 và +84912345678 đều được', async () => {
      const a = await post({});
      expect(a.status).toBe(201);
      const b = await post({ phone: '+84912345678' });
      expect(b.status).toBe(201);
    });

    it('SĐT có dấu cách / gạch / chấm được chuẩn hóa và nhận', async () => {
      const res = await post({ phone: '0912 345-678' });
      expect(res.status).toBe(201);
      expect(res.body.phone).toBe('0912345678');
      const dot = await post({ phone: '+84.912.345.678' });
      expect(dot.status).toBe(201);
    });

    it.each(['abc!!', '12345', '0912345', '09123456789', '+8491234567', '0812345678a'])(
      'SĐT sai "%s" bị từ chối 400 "Số điện thoại không hợp lệ"',
      async (phone) => {
        const res = await post({ phone });
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Số điện thoại không hợp lệ');
      },
    );

    it('họ tên / chủ đề / nội dung toàn dấu cách bị từ chối bằng tiếng Việt', async () => {
      const name = await post({ fullName: '   ' });
      expect(name.status).toBe(400);
      expect(messagesOf(name)).toContain('Họ tên không được để trống');
      const subject = await post({ subject: '   ' });
      expect(subject.status).toBe(400);
      expect(messagesOf(subject)).toContain('Chủ đề không được để trống');
      const message = await post({ message: '   ' });
      expect(message.status).toBe(400);
      expect(messagesOf(message)).toContain('Nội dung không được để trống');
    });

    it('giới hạn độ dài: họ tên 100, chủ đề 200, nội dung 2000', async () => {
      expect((await post({ fullName: 'FIX-D-' + 'a'.repeat(95) })).status).toBe(400);
      expect(messagesOf(await post({ fullName: 'FIX-D-' + 'a'.repeat(95) }))).toContain(
        'Họ tên không quá 100 ký tự',
      );
      expect(messagesOf(await post({ subject: 'a'.repeat(201) }))).toContain(
        'Chủ đề không quá 200 ký tự',
      );
      const longMsg = await post({ message: 'a'.repeat(2001) });
      expect(longMsg.status).toBe(400);
      expect(messagesOf(longMsg)).toContain('Nội dung không quá 2000 ký tự');
      expect((await post({ message: 'a'.repeat(2000) })).status).toBe(201);
    });

    it('email sai trả thông báo tiếng Việt', async () => {
      const res = await post({ email: 'a@b' });
      expect(res.status).toBe(400);
      expect(messagesOf(res)).toContain('Email không hợp lệ');
    });

    it('admin lấy danh sách có phân trang: mặc định 20/trang và có meta', async () => {
      const res = await http().get('/contact-messages').set(auth());
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.items)).toBe(true);
      expect(res.body.items.length).toBeLessThanOrEqual(20);
      expect(res.body.meta).toMatchObject({ page: 1, limit: 20 });
      expect(typeof res.body.meta.total).toBe('number');
      expect(typeof res.body.meta.totalPages).toBe('number');
      expect(typeof res.body.meta.unreadCount).toBe('number');
    });

    it('?page&limit chia trang đúng, tin mới nhất trước, không trùng giữa các trang', async () => {
      const p1 = await http().get('/contact-messages?page=1&limit=3').set(auth());
      const p2 = await http().get('/contact-messages?page=2&limit=3').set(auth());
      expect(p1.status).toBe(200);
      expect(p1.body.items).toHaveLength(3);
      expect(p1.body.meta).toMatchObject({ page: 1, limit: 3 });
      const ids1 = p1.body.items.map((m: { id: string }) => m.id);
      const ids2 = p2.body.items.map((m: { id: string }) => m.id);
      expect(ids1.filter((id: string) => ids2.includes(id))).toHaveLength(0);
      const t = (m: { createdAt: string }) => new Date(m.createdAt).getTime();
      expect(t(p1.body.items[0])).toBeGreaterThanOrEqual(t(p1.body.items[2]));
      expect(p1.body.meta.totalPages).toBe(Math.ceil(p1.body.meta.total / 3));
    });

    it('limit/page sai bị từ chối 400 bằng tiếng Việt', async () => {
      const res = await http().get('/contact-messages?limit=0').set(auth());
      expect(res.status).toBe(400);
      expect(messagesOf(res)).toContain('Số tin mỗi trang');
      expect((await http().get('/contact-messages?page=abc').set(auth())).status).toBe(400);
    });

    it('đánh dấu đã đọc vẫn chạy', async () => {
      const created = await post({});
      const res = await http().patch(`/contact-messages/${created.body.id}/read`).set(auth());
      expect(res.status).toBe(200);
      expect(res.body.isRead).toBe(true);
    });
  });

  describe('Cấu hình thanh toán', () => {
    const valid = {
      bankBin: '970422',
      bankName: 'MB Bank',
      accountNo: '0123456789',
      accountName: 'VIETTOUR TRAVEL',
    };
    const patch = (override: Record<string, unknown>) =>
      http()
        .patch('/payment-config')
        .set(auth())
        .send({ ...valid, ...override });

    it.each(['12', 'abc', '97042', '9704221', '97042a', ' '])(
      'BIN "%s" bị từ chối với "Mã BIN ngân hàng gồm 6 chữ số"',
      async (bankBin) => {
        const res = await patch({ bankBin });
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Mã BIN ngân hàng gồm 6 chữ số');
      },
    );

    it.each(['abc', '12345', '1'.repeat(20), 'ab-12$%&', '99 88 77'])(
      'số tài khoản "%s" bị từ chối với "Số tài khoản gồm 6–19 chữ số"',
      async (accountNo) => {
        const res = await patch({ accountNo });
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Số tài khoản gồm 6–19 chữ số');
      },
    );

    it('tên ngân hàng / tên chủ tài khoản toàn dấu cách hoặc quá 100 ký tự bị từ chối', async () => {
      expect(messagesOf(await patch({ bankName: '   ' }))).toContain(
        'Tên ngân hàng không được để trống',
      );
      expect(messagesOf(await patch({ accountName: '   ' }))).toContain(
        'Tên chủ tài khoản không được để trống',
      );
      expect(messagesOf(await patch({ bankName: 'a'.repeat(101) }))).toContain(
        'Tên ngân hàng không quá 100 ký tự',
      );
      expect(messagesOf(await patch({ accountName: 'a'.repeat(101) }))).toContain(
        'Tên chủ tài khoản không quá 100 ký tự',
      );
    });

    it('cấu hình đúng (BIN 6 số, TK 6 và 19 số) lưu được và đọc lại đúng', async () => {
      const six = await patch({ accountNo: '123456' });
      expect(six.status).toBe(200);
      const nineteen = await patch({ accountNo: '1234567890123456789' });
      expect(nineteen.status).toBe(200);
      const ok = await patch({});
      expect(ok.status).toBe(200);
      const got = await http().get('/payment-config').set(auth());
      expect(got.body).toMatchObject(valid);
    });

    it('giá trị bị cắt dấu cách hai đầu khi lưu', async () => {
      const res = await patch({ accountNo: ' 0123456789 ', bankName: ' MB Bank ' });
      expect(res.status).toBe(200);
      expect(res.body.accountNo).toBe('0123456789');
      expect(res.body.bankName).toBe('MB Bank');
    });
  });

  describe('Chatbot', () => {
    const patch = (body: Record<string, unknown>) =>
      http().patch('/chatbot-config').set(auth()).send(body);

    it('prompt rỗng hoặc toàn dấu cách bị từ chối 400 "Prompt không được để trống"', async () => {
      for (const systemPrompt of ['', '    ']) {
        const res = await patch({ systemPrompt });
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Prompt không được để trống');
      }
      const missing = await patch({});
      expect(missing.status).toBe(400);
      expect(messagesOf(missing)).toContain('Prompt không được để trống');
    });

    it('prompt trên 4000 ký tự bị từ chối, đúng 4000 ký tự thì được', async () => {
      const tooLong = await patch({ systemPrompt: 'a'.repeat(4001) });
      expect(tooLong.status).toBe(400);
      expect(messagesOf(tooLong)).toContain('Prompt không quá 4000 ký tự');
      const ok = await patch({ systemPrompt: 'a'.repeat(4000) });
      expect(ok.status).toBe(200);
    });

    it('prompt hợp lệ lưu được, được cắt dấu cách và đọc lại đúng', async () => {
      const res = await patch({ systemPrompt: `  ${DEFAULT_PROMPT}  ` });
      expect(res.status).toBe(200);
      expect(res.body.systemPrompt).toBe(DEFAULT_PROMPT);
      const got = await http().get('/chatbot-config').set(auth());
      expect(got.body.systemPrompt).toBe(DEFAULT_PROMPT);
    });

    it('gửi tin nhắn rỗng / toàn dấu cách trả 400 "Vui lòng nhập nội dung tin nhắn"', async () => {
      for (const message of ['', '   ']) {
        const res = await http().post('/chatbot/message').send({ message });
        expect(res.status).toBe(400);
        expect(messagesOf(res)).toContain('Vui lòng nhập nội dung tin nhắn');
      }
      const missing = await http().post('/chatbot/message').send({});
      expect(messagesOf(missing)).toContain('Vui lòng nhập nội dung tin nhắn');
    });

    describe('gọi model (fetch đã được mock, không gọi ra ngoài)', () => {
      let fetchSpy: ReturnType<typeof vi.spyOn>;
      const savedEnvKey = process.env.OPENROUTER_API_KEY;

      beforeEach(() => {
        process.env.OPENROUTER_API_KEY = 'khong-phai-key-that-chi-de-test';
        fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
          new Response(JSON.stringify({ choices: [{ message: { content: 'Xin chào từ mock' } }] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      });

      afterEach(async () => {
        fetchSpy.mockRestore();
        if (savedEnvKey === undefined) delete process.env.OPENROUTER_API_KEY;
        else process.env.OPENROUTER_API_KEY = savedEnvKey;
        await dataSource.query('UPDATE chatbot_configs SET "systemPrompt" = $1', [
          originalChatbot.systemPrompt,
        ]);
      });

      it('config DB trống/toàn dấu cách thì dùng prompt mặc định, không gửi prompt rỗng cho model', async () => {
        await dataSource.query(`UPDATE chatbot_configs SET "systemPrompt" = '   '`);
        const res = await http().post('/chatbot/message').send({ message: 'Xin chào' });
        expect(res.status).toBe(201);
        expect(res.body.reply).toBe('Xin chào từ mock');
        const body = JSON.parse(fetchSpy.mock.calls[0][1]!.body as string);
        expect(body.messages[0]).toEqual({ role: 'system', content: DEFAULT_PROMPT });
      });

      it('prompt hợp lệ trong DB được dùng nguyên văn', async () => {
        await dataSource.query(`UPDATE chatbot_configs SET "systemPrompt" = 'FIX-D- prompt thử'`);
        await http().post('/chatbot/message').send({ message: 'Xin chào' });
        const body = JSON.parse(fetchSpy.mock.calls[0][1]!.body as string);
        expect(body.messages[0]).toEqual({ role: 'system', content: 'FIX-D- prompt thử' });
      });

      it('tin nhắn 3000 ký tự không dấu cách vẫn được nhận', async () => {
        const res = await http()
          .post('/chatbot/message')
          .send({ message: 'x'.repeat(3000) });
        expect(res.status).toBe(201);
      });

      it('OpenRouter lỗi thì trả 503 tiếng Việt, không lộ chữ lỗi thô tiếng Anh', async () => {
        fetchSpy.mockResolvedValue(new Response('{"error":"Upstream boom"}', { status: 500 }));
        const res = await http().post('/chatbot/message').send({ message: 'Xin chào' });
        expect(res.status).toBe(503);
        expect(messagesOf(res)).not.toContain('Upstream boom');
        expect(messagesOf(res)).toContain('Chatbot tạm thời không phản hồi');
      });
    });

    it('chưa có API key thì trả 503 bằng tiếng Việt dễ hiểu', async () => {
      const savedEnv = process.env.OPENROUTER_API_KEY;
      delete process.env.OPENROUTER_API_KEY;
      await dataSource.query('UPDATE chatbot_configs SET "apiKey" = NULL');
      try {
        const res = await http().post('/chatbot/message').send({ message: 'Xin chào' });
        expect(res.status).toBe(503);
        expect(messagesOf(res)).toContain('Chatbot hiện chưa sẵn sàng');
        expect(messagesOf(res)).not.toContain('OPENROUTER_API_KEY');
      } finally {
        if (savedEnv !== undefined) process.env.OPENROUTER_API_KEY = savedEnv;
        await dataSource.query('UPDATE chatbot_configs SET "apiKey" = $1', [originalChatbot.apiKey]);
      }
    });
  });
});
