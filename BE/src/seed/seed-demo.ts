/**
 * Script seed dữ liệu demo thật cho VietTour (SCRUM-106 — Seed Real Demo Data) — dùng để đưa DB
 * về trạng thái sạch, đủ dữ liệu đẹp trước khi quay video/demo, phòng khi lỡ bấm nhầm hay tạo
 * rác trong lúc thao tác thử.
 *
 * Tạo: 3 tài khoản test (customer/staff/admin), 3 danh mục, 6 tour kèm lịch khởi hành + ảnh
 * gallery, 3 đơn đặt tour mẫu (chờ duyệt/đã duyệt/hoàn thành kèm đánh giá), 1 tour yêu thích
 * mẫu, 1 tin nhắn liên hệ mẫu, cấu hình thanh toán + chatbot mặc định.
 *
 * Mặc định KHÔNG xóa gì — chỉ bổ sung những gì còn thiếu, để không ghi đè dữ liệu demo đã có sẵn.
 *
 * Muốn xóa sạch tour/booking/review/yêu thích/liên hệ cũ rồi seed lại từ đầu, chạy với cờ --reset.
 * Không bao giờ xóa bảng users hay chatbot_configs.apiKey (tránh mất tài khoản/API key thật).
 *
 * Cách chạy: npm run build && npm run seed:demo -- [--reset]
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../entities/user.entity.js';
import { Category, Region } from '../entities/category.entity.js';
import { Tour, TourStatus } from '../entities/tour.entity.js';
import { TourImage } from '../entities/tour-image.entity.js';
import { TourSchedule } from '../entities/tour-schedule.entity.js';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { BookingDetail, PassengerType } from '../entities/booking-detail.entity.js';
import { Review } from '../entities/review.entity.js';
import { PaymentProof } from '../entities/payment-proof.entity.js';
import { PaymentConfig } from '../entities/payment-config.entity.js';
import { ChatbotConfig } from '../entities/chatbot-config.entity.js';
import { Favorite } from '../entities/favorite.entity.js';
import { ContactMessage } from '../entities/contact-message.entity.js';
import { vnDayKey } from '../common/vn-day-range.js';

const isReset = process.argv.includes('--reset');

const DEFAULT_SYSTEM_PROMPT =
  'Bạn là trợ lý tư vấn du lịch trong nước của VietTour. Hãy trả lời thân thiện, ngắn gọn bằng tiếng Việt về lịch trình, giá tour và hướng dẫn đặt tour.';

const TEST_ACCOUNTS = [
  { fullName: 'Khách Hàng Test', email: 'customer@test.com', role: UserRole.CUSTOMER },
  { fullName: 'Nhân Viên Test', email: 'staff@test.com', role: UserRole.STAFF },
  { fullName: 'Admin Test', email: 'admin@test.com', role: UserRole.ADMIN },
];

const CATEGORIES = [
  { name: 'Di sản Miền Bắc', region: Region.MIEN_BAC },
  { name: 'Di sản Miền Trung', region: Region.MIEN_TRUNG },
  { name: 'Biển đảo Miền Nam', region: Region.MIEN_NAM },
];

interface TourSeed {
  name: string;
  subtitle: string;
  description: string;
  durationLabel: string;
  price: number;
  thumbnailUrl: string;
  categoryIndex: number;
}

// Ảnh gallery thêm cho mỗi tour (ngoài thumbnailUrl) — để trang chi tiết tour có nhiều hơn 1 ảnh thật.
const GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80',
];

const TOURS: TourSeed[] = [
  {
    name: 'Vịnh Hạ Long - Kỳ quan thiên nhiên thế giới',
    subtitle: 'Du thuyền ngắm vịnh, khám phá hang động',
    description:
      'Khám phá vịnh Hạ Long bằng du thuyền, ngắm hàng nghìn đảo đá vôi, ghé thăm hang Sửng Sốt và làng chài cổ.',
    durationLabel: '3 ngày 2 đêm',
    price: 3590000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 0,
  },
  {
    name: 'Hà Nội phố cổ - Tàu hỏa phố Phùng Hưng',
    subtitle: 'Khám phá phố cổ ngàn năm văn hiến',
    description:
      'Dạo bước phố cổ Hà Nội, check-in phố đường tàu, thưởng thức ẩm thực đường phố trứ danh.',
    durationLabel: '2 ngày 1 đêm',
    price: 1890000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 0,
  },
  {
    name: 'Du thuyền Hạ Long cao cấp 5 sao',
    subtitle: 'Nghỉ dưỡng đẳng cấp trên du thuyền 5 sao',
    description: 'Trải nghiệm nghỉ dưỡng sang trọng trên du thuyền 5 sao giữa vịnh Hạ Long.',
    durationLabel: '4 ngày 3 đêm',
    price: 7990000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 0,
  },
  {
    name: 'Đà Nẵng - Cầu Vàng Bà Nà Hills',
    subtitle: 'Thiên đường nghỉ dưỡng trên mây',
    description: 'Tham quan Cầu Vàng, làng Pháp Bà Nà Hills và tận hưởng khí hậu mát mẻ trên núi.',
    durationLabel: '2 ngày 1 đêm',
    price: 2490000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 1,
  },
  {
    name: 'Phong Nha - Kẻ Bàng Khám phá hang động',
    subtitle: 'Hệ thống hang động kỳ vĩ bậc nhất thế giới',
    description: 'Khám phá hệ thống hang động kỳ vĩ tại Vườn quốc gia Phong Nha - Kẻ Bàng.',
    durationLabel: '3 ngày 2 đêm',
    price: 4500000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 1,
  },
  {
    name: 'Sài Gòn về đêm - Hoa lệ phương Nam',
    subtitle: 'Trải nghiệm nhịp sống thành phố không ngủ',
    description: 'Dạo phố đi bộ Nguyễn Huệ, du thuyền sông Sài Gòn và khám phá ẩm thực về đêm.',
    durationLabel: '2 ngày 1 đêm',
    price: 2190000,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=800&q=80',
    categoryIndex: 2,
  },
];

// Ngày khởi hành tính theo giờ Việt Nam (không lệch ngày khi máy chạy seed ở múi giờ UTC).
function futureDate(daysFromNow: number): string {
  return vnDayKey(new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000));
}

async function main() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [
      User,
      Category,
      Tour,
      TourImage,
      TourSchedule,
      Booking,
      BookingDetail,
      Review,
      PaymentProof,
      PaymentConfig,
      ChatbotConfig,
      Favorite,
      ContactMessage,
    ],
  });
  await dataSource.initialize();
  console.log(`Đã kết nối DB "${process.env.DB_NAME}". Chế độ: ${isReset ? 'RESET (xóa sạch & seed lại)' : 'bổ sung (không xóa dữ liệu hiện có)'}`);

  if (isReset) {
    await dataSource.query(
      'TRUNCATE TABLE reviews, booking_details, payment_proofs, bookings, favorites, tour_schedules, tour_images, tours, categories, contact_messages RESTART IDENTITY CASCADE',
    );
    console.log('Đã xóa sạch tour/booking/review/yêu thích/liên hệ cũ.');
  }

  // 1. Tài khoản test — luôn đảm bảo tồn tại, không bao giờ xóa bảng users.
  const userRepo = dataSource.getRepository(User);
  const passwordHash = await bcrypt.hash('Test@123', 10);
  for (const acc of TEST_ACCOUNTS) {
    const existing = await userRepo.findOne({ where: { email: acc.email } });
    if (existing) continue;
    await userRepo.save(
      userRepo.create({
        fullName: acc.fullName,
        email: acc.email,
        passwordHash,
        role: acc.role,
        isActive: true,
      }),
    );
    console.log(`Đã tạo tài khoản test: ${acc.email} / Test@123`);
  }
  const customer = await userRepo.findOneOrFail({ where: { email: 'customer@test.com' } });

  // 2. Danh mục + tour mẫu — chỉ seed khi DB đang trống tour (reset hoặc lần đầu).
  const tourRepo = dataSource.getRepository(Tour);
  const categoryRepo = dataSource.getRepository(Category);
  const existingTourCount = await tourRepo.count();
  if (existingTourCount === 0) {
    const categories = await categoryRepo.save(
      CATEGORIES.map((c) => categoryRepo.create(c)),
    );

    const scheduleRepo = dataSource.getRepository(TourSchedule);
    const tourImageRepo = dataSource.getRepository(TourImage);
    const createdTours: Tour[] = [];
    for (const t of TOURS) {
      const tour = await tourRepo.save(
        tourRepo.create({
          name: t.name,
          subtitle: t.subtitle,
          description: t.description,
          durationLabel: t.durationLabel,
          price: t.price,
          thumbnailUrl: t.thumbnailUrl,
          status: TourStatus.ACTIVE,
          category: categories[t.categoryIndex],
        }),
      );
      createdTours.push(tour);
      await tourImageRepo.save(
        GALLERY_IMAGES.map((imageUrl) => tourImageRepo.create({ tour, imageUrl })),
      );
      await scheduleRepo.save([
        scheduleRepo.create({
          tour,
          departureDate: futureDate(14),
          maxSeats: 30,
          bookedSeats: 0,
        }),
        scheduleRepo.create({
          tour,
          departureDate: futureDate(30),
          maxSeats: 30,
          bookedSeats: 0,
        }),
      ]);
    }
    console.log(`Đã tạo ${categories.length} danh mục và ${createdTours.length} tour kèm lịch khởi hành.`);

    // 3. Vài booking mẫu cho tài khoản customer@test.com: 1 đang chờ, 1 đã duyệt, 1 đã hoàn thành + review.
    const bookingRepo = dataSource.getRepository(Booking);
    const detailRepo = dataSource.getRepository(BookingDetail);
    const reviewRepo = dataSource.getRepository(Review);
    const schedulesOf = async (tour: Tour) =>
      scheduleRepo.find({ where: { tour: { id: tour.id } }, order: { departureDate: 'ASC' } });

    const seedBooking = async (
      tour: Tour,
      status: BookingStatus,
      withReview: boolean,
    ) => {
      const schedules = await schedulesOf(tour);
      const schedule = schedules[0];
      const booking = await bookingRepo.save(
        bookingRepo.create({
          user: customer,
          tourSchedule: schedule,
          bookingCode: `BKDEMO${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          totalPrice: Number(tour.price) * 2,
          status,
        }),
      );
      await detailRepo.save([
        detailRepo.create({
          booking,
          passengerName: 'Khách Hàng Test',
          passengerDob: '1998-05-20',
          passengerType: PassengerType.ADULT,
        }),
        detailRepo.create({
          booking,
          passengerName: 'Người Thân Test',
          passengerDob: '2000-01-01',
          passengerType: PassengerType.ADULT,
        }),
      ]);
      schedule.bookedSeats += 2;
      await scheduleRepo.save(schedule);
      if (withReview) {
        await reviewRepo.save(
          reviewRepo.create({
            tour,
            user: customer,
            booking,
            rating: 5,
            comment: 'Chuyến đi tuyệt vời, hướng dẫn viên nhiệt tình, cảnh đẹp mê ly!',
            images: [],
          }),
        );
      }
      return booking;
    };

    await seedBooking(createdTours[0], BookingStatus.PENDING, false);
    await seedBooking(createdTours[1], BookingStatus.CONFIRMED, false);
    await seedBooking(createdTours[2], BookingStatus.COMPLETED, true);
    console.log('Đã tạo 3 đơn đặt tour mẫu (chờ duyệt / đã duyệt / hoàn thành + đánh giá) cho customer@test.com.');
  } else {
    console.log(`DB đã có ${existingTourCount} tour, bỏ qua seed tour/booking để không ghi đè dữ liệu hiện có (dùng --reset nếu muốn xóa sạch và seed lại).`);
  }

  // 3b. Một tour yêu thích mẫu cho customer@test.com — chỉ tạo nếu khách chưa yêu thích tour nào.
  const favoriteRepo = dataSource.getRepository(Favorite);
  const existingFavoriteCount = await favoriteRepo.count({ where: { user: { id: customer.id } } });
  if (existingFavoriteCount === 0) {
    const firstTour = await tourRepo.findOne({ where: {}, order: { createdAt: 'ASC' } });
    if (firstTour) {
      await favoriteRepo.save(favoriteRepo.create({ user: customer, tour: firstTour }));
      console.log(`Đã thêm tour "${firstTour.name}" vào danh sách yêu thích của customer@test.com.`);
    }
  }

  // 3c. Một tin nhắn liên hệ mẫu — chỉ tạo nếu bảng contact_messages đang trống.
  const contactMessageRepo = dataSource.getRepository(ContactMessage);
  const existingContactCount = await contactMessageRepo.count();
  if (existingContactCount === 0) {
    await contactMessageRepo.save(
      contactMessageRepo.create({
        fullName: 'Nguyễn Văn Demo',
        email: 'demo-contact@example.com',
        phone: '0909123456',
        subject: 'Tư vấn tour',
        message: 'Chào VietTour, cho mình hỏi tour Hạ Long còn chỗ cho đoàn 4 người không ạ?',
        isRead: false,
      }),
    );
    console.log('Đã tạo 1 tin nhắn liên hệ mẫu.');
  }

  // 4. Cấu hình thanh toán mặc định — chỉ tạo nếu chưa có, không ghi đè cấu hình thật đã nhập.
  const paymentConfigRepo = dataSource.getRepository(PaymentConfig);
  const existingPaymentConfig = await paymentConfigRepo.find({ take: 1 });
  if (existingPaymentConfig.length === 0) {
    await paymentConfigRepo.save(
      paymentConfigRepo.create({
        bankBin: '970422',
        bankName: 'MB Bank',
        accountNo: '0123456789',
        accountName: 'VIETTOUR TRAVEL',
      }),
    );
    console.log('Đã tạo cấu hình thanh toán mặc định (MB Bank — nhớ vào /admin/payment-config đổi lại số TK thật trước khi quay).');
  }

  // 5. Cấu hình chatbot mặc định — chỉ tạo nếu chưa có, KHÔNG đụng vào apiKey nếu đã cấu hình.
  const chatbotConfigRepo = dataSource.getRepository(ChatbotConfig);
  const existingChatbotConfig = await chatbotConfigRepo.find({ take: 1 });
  if (existingChatbotConfig.length === 0) {
    await chatbotConfigRepo.save(
      chatbotConfigRepo.create({ systemPrompt: DEFAULT_SYSTEM_PROMPT, apiKey: null }),
    );
    console.log('Đã tạo cấu hình chatbot mặc định (chưa có API key — nhớ vào /admin/chatbot cấu hình trước khi quay).');
  }

  await dataSource.destroy();
  console.log('Seed hoàn tất.');
}

main().catch((err) => {
  console.error('Seed thất bại:', err);
  process.exit(1);
});
