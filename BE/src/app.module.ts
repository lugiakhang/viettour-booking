import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ToursModule } from './tours/tours.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { UsersModule } from './users/users.module.js';
import { ChatbotModule } from './chatbot/chatbot.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { ContactModule } from './contact/contact.module.js';
import { PaymentConfigModule } from './payment-config/payment-config.module.js';
import { User } from './entities/user.entity.js';
import { Category } from './entities/category.entity.js';
import { Tour } from './entities/tour.entity.js';
import { TourImage } from './entities/tour-image.entity.js';
import { TourSchedule } from './entities/tour-schedule.entity.js';
import { Booking } from './entities/booking.entity.js';
import { BookingDetail } from './entities/booking-detail.entity.js';
import { PaymentProof } from './entities/payment-proof.entity.js';
import { Review } from './entities/review.entity.js';
import { ChatbotConfig } from './entities/chatbot-config.entity.js';
import { Favorite } from './entities/favorite.entity.js';
import { ContactMessage } from './entities/contact-message.entity.js';
import { PaymentConfig } from './entities/payment-config.entity.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Giới hạn chung rộng rãi cho toàn bộ API (chỉ để chặn spam/DoS thô, không ảnh
    // hưởng duyệt web bình thường) — @Throttle riêng ở /auth/login mới là giới hạn
    // bảo mật thật sự nghiêm ngặt (5 lần/phút), không phụ thuộc vào số này.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60000, limit: 300 }],
      // Thông báo hiển thị thẳng cho người dùng nên phải là tiếng Việt (mặc định là
      // "ThrottlerException: Too Many Requests").
      errorMessage: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, Category, Tour, TourImage, TourSchedule, Booking, BookingDetail, PaymentProof, Review, ChatbotConfig, Favorite, ContactMessage, PaymentConfig],
      synchronize: true,
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'be',
    }),
    AuthModule,
    CategoriesModule,
    ToursModule,
    BookingsModule,
    PaymentsModule,
    ReviewsModule,
    UsersModule,
    ReportsModule,
    ChatbotModule,
    FavoritesModule,
    ContactModule,
    PaymentConfigModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
