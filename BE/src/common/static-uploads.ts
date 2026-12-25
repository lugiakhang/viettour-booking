import type { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Chỉ 3 thư mục ảnh công khai được phục vụ tĩnh. Ảnh biên lai (payment-proofs) không nằm trong
 * danh sách, chỉ lấy được qua API có đăng nhập.
 */
const PUBLIC_UPLOAD_DIRS = ['avatars', 'tours', 'reviews'];

export function serveUploads(app: NestExpressApplication) {
  for (const dir of PUBLIC_UPLOAD_DIRS) {
    const path = join(process.cwd(), 'uploads', dir);
    mkdirSync(path, { recursive: true });
    app.useStaticAssets(path, { prefix: `/uploads/${dir}/` });
  }
}
