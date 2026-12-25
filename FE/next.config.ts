import type { NextConfig } from "next";

// Ảnh do backend lưu (avatar, ảnh tour, ảnh biên lai, ảnh đánh giá...) được phục vụ tại
// NEXT_PUBLIC_API_URL/uploads/... — next/image chặn mọi domain remote không nằm trong danh
// sách này, nên phải khai báo động theo đúng domain/port của backend đang cấu hình.
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000');

// Next 16 chặn tối ưu ảnh từ host phân giải ra IP nội bộ (127.0.0.1, ::1, 10.x, 192.168.x...) để
// chống SSRF, mà KHÔNG nói rõ lý do: trình duyệt chỉ nhận 400 `"url" parameter is not allowed`
// (lý do thật chỉ có trong log của server: "hostname resolved to private IP ... use
// images.dangerouslyAllowLocalIP"). Lúc dev, API chạy ở localhost nên ảnh upload bị 400 dù
// remotePatterns đã khai báo đúng. Chỉ bật cờ này khi chính host của API (NEXT_PUBLIC_API_URL)
// là localhost/loopback; production dùng domain thật (IP công khai) nên cờ vẫn tắt. Không bật cho
// mọi host: remotePatterns vẫn là danh sách cho phép, và pattern của API chỉ cho phép /uploads/**.
const isLoopbackApi = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(apiUrl.hostname);

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    dangerouslyAllowLocalIP: isLoopbackApi,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'img.vietqr.io',
      },
      {
        protocol: apiUrl.protocol.replace(':', '') as 'http' | 'https',
        hostname: apiUrl.hostname,
        port: apiUrl.port || undefined,
        pathname: '/uploads/**',
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
