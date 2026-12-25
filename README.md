# VietTour — Website bán tour du lịch trong nước tích hợp Chatbot AI

Đồ án học phần Quản lý dự án CNTT — Lư Gia Khang.

| Thư mục | Nội dung |
|---|---|
| `BE/` | Backend NestJS + TypeORM + PostgreSQL (12 module: Auth, Categories, Tours, Bookings, Payments, Reviews, Users, Reports, Chatbot, Favorites, Contact, Payment-config) |
| `FE/` | Frontend Next.js (App Router) — trang khách hàng và trang quản trị `/admin` |
| `docker-compose.yml` | Chạy cả 3 phần (PostgreSQL, backend, frontend) bằng Docker |

Yêu cầu: Node.js 22, PostgreSQL 17 (hoặc Docker Desktop nếu chạy bằng Docker).

## Cách 1 — Chạy bằng Docker (nhanh nhất)

```bash
cp .env.docker.example .env          # rồi sửa JWT_SECRET, điền OPENROUTER_API_KEY nếu muốn dùng chatbot
docker compose up -d --build
docker compose exec backend node dist/seed/seed-demo.js    # nạp dữ liệu mẫu (chạy sau khi backend đã khởi động xong)
```

- Website: http://localhost:3001 — API: http://localhost:3000
- Bảng dữ liệu được TypeORM tự tạo khi backend khởi động lần đầu (`synchronize: true`), nên phải chờ backend chạy xong rồi mới seed.

## Cách 2 — Chạy trực tiếp trên máy

**1. Tạo database** tên `viettour` trong PostgreSQL.

**2. Backend** — tạo file `BE/.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=<mật khẩu PostgreSQL>
DB_NAME=viettour
JWT_SECRET=<chuỗi bí mật dài, ngẫu nhiên>
# Tuỳ chọn, cho chatbot (cũng có thể nhập API key trong trang /admin/chatbot):
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free
```

```bash
cd BE
npm install
npm run start:dev        # chạy ở http://localhost:3000, tự tạo bảng lần đầu
```

**3. Nạp dữ liệu mẫu** (mở terminal khác, backend đã chạy ít nhất 1 lần):

```bash
cd BE
npm run build
npm run seed:demo                 # chỉ bổ sung, không xoá dữ liệu đang có
npm run seed:demo -- --reset      # XOÁ SẠCH tour/đơn/đánh giá/yêu thích/liên hệ rồi seed lại
```

**4. Frontend** — tạo file `FE/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

```bash
cd FE
npm install
npm run dev -- -p 3001   # cổng 3000 đã dành cho backend
```

Mở http://localhost:3001.

Quên mật khẩu: đồ án chưa gửi email thật, mã đặt lại được ghi ở cửa sổ đang chạy backend (dòng `[GIẢ LẬP EMAIL]`), không hiện trên web.

### Cổng 3000/3001 đang bận

Chọn cổng khác cho backend bằng biến `PORT`, rồi trỏ frontend tới đúng cổng đó (ví dụ backend 3003, frontend 3005):

```bash
# bash
cd BE && PORT=3003 npm run start:dev
cd FE && NEXT_PUBLIC_API_URL=http://localhost:3003 npm run dev -- -p 3005
```

```powershell
# PowerShell (mỗi lệnh một cửa sổ)
cd BE; $env:PORT="3003"; npm run start:dev
cd FE; $env:NEXT_PUBLIC_API_URL="http://localhost:3003"; npm run dev -- -p 3005
```

### Mở từ điện thoại hoặc máy khác cùng wifi

1. Xem IP máy đang chạy backend (`ipconfig`, ví dụ `192.168.1.10`).
2. Đặt `NEXT_PUBLIC_API_URL=http://192.168.1.10:3000` trong `FE/.env.local`. Không để `localhost`, vì máy khác sẽ hiểu `localhost` là chính nó.
3. Chạy lại frontend. Nếu dùng bản build thì phải `npm run build` lại, vì giá trị này được đóng vào lúc build.
4. Máy khác mở `http://192.168.1.10:3001`. Nếu không vào được, cho phép Node.js qua tường lửa Windows.

## Dữ liệu mẫu và tài khoản đăng nhập

Lệnh seed tạo 3 tài khoản (mật khẩu đều là `Test@123`):

| Email | Vai trò | Vào đâu |
|---|---|---|
| `customer@test.com` | Khách hàng | Trang chủ, đặt tour, `/profile/bookings` |
| `staff@test.com` | Nhân viên | `/admin` — duyệt đơn, kiểm tra biên lai |
| `admin@test.com` | Quản trị | `/admin` — toàn bộ quyền + báo cáo, cấu hình |

Kèm theo: 3 danh mục, 6 tour (mỗi tour có lịch trình từng ngày và 2 lịch khởi hành), 3 đơn mẫu của `customer@test.com` (chờ duyệt / đã duyệt / hoàn thành có đánh giá 5★), 1 tour yêu thích, 1 tin nhắn liên hệ, cấu hình thanh toán và cấu hình chatbot mặc định.

Ảnh tour mẫu lấy từ Unsplash và Pexels. Ba ảnh Phong Nha trong `FE/public/images/tours` lấy từ Wikimedia Commons, đã thu nhỏ:

- `phong-nha-dong-thien-duong.jpg`: [Edgardo W. Olivera, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Cueva_Para%C3%ADso,_Phong_Nha,_Vietnam_(36277324796).jpg)
- `phong-nha-cua-hang.jpg`: [Andre Hospers, CC BY 4.0](https://commons.wikimedia.org/wiki/File:Dong_Hoi_Phong_Nha_grotten.jpg)
- `phong-nha-thuyen.jpg`: [Andre Hospers, CC BY 4.0](https://commons.wikimedia.org/wiki/File:Dong_Hoi_Phong_Nha_grotten_(59500).jpg)

Trước khi demo: vào `/admin/payment-config` đổi sang số tài khoản thật, và vào `/admin/chatbot` nhập API key OpenRouter (nếu chưa đặt trong `.env`).

## Kiểm thử

```bash
cd BE
npm run test        # unit test
npm run lint
# e2e test gọi API thật và ghi dữ liệu vào DB → dùng DB riêng (tạo trước DB rỗng viettour_e2e):
DB_NAME=viettour_e2e npm run test:e2e              # bash
# PowerShell:  $env:DB_NAME="viettour_e2e"; npm run test:e2e
```

```bash
cd FE
npm run lint
npm run build
```

CI (GitHub Actions, `.github/workflows/ci.yml`) chạy lint + build backend và build frontend khi push hoặc mở PR vào `develop`/`main`.

## Tài liệu dự án

Báo cáo, SRS, UML, thiết kế CSDL, WBS/Gantt và slide được nộp kèm thành các file riêng, không nằm trong mã nguồn.
