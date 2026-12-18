import Link from 'next/link';

/** Hiện thay cho nội dung trang quản trị khi vai trò hiện tại không được vào mục đó. */
export function AdminAccessDenied() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4">
      <div
        role="alert"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDEAEA] text-[#D6372F]">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm0 2a3 3 0 0 1 3 3v3H9V7a3 3 0 0 1 3-3Z" />
          </svg>
        </span>
        <h1 className="mt-4 text-lg font-bold text-[#15355E]">Bạn không có quyền truy cập mục này</h1>
        <p className="mt-2 text-sm text-[#555555]">
          Mục này chỉ dành cho quản trị viên. Nếu cần sử dụng, vui lòng liên hệ quản trị viên để được cấp quyền.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#1A73C7] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#15355E]"
        >
          Về Dashboard
        </Link>
      </div>
    </div>
  );
}
