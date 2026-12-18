import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  // Cho phép FE (chạy ở origin/port khác lúc dev lẫn production) gọi API thật qua fetch từ trình duyệt.
  // Retry-After phải được "expose" để FE (khác origin) đọc được và hiện đếm ngược khi bị giới hạn tần suất.
  app.enableCors({ origin: true, credentials: true, exposedHeaders: ['Retry-After'] });
  const uploadsPath = join(process.cwd(), 'uploads');
  mkdirSync(uploadsPath, { recursive: true });
  app.useStaticAssets(uploadsPath, { prefix: '/uploads/' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  // Tự động ẩn field @Exclude() (passwordHash, resetToken...) khỏi MỌI response,
  // kể cả khi User bị lồng sâu qua Booking/Review/PaymentProof.
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
