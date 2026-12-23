import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    // Các file e2e dùng chung 1 database nên phải chạy lần lượt, tránh giành dữ liệu của nhau.
    fileParallelism: false,
    include: ['**/*.e2e-spec.ts'],
  },
});
