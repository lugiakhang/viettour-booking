'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

interface ContactMessageResponse {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface ContactListResponse {
  items: ContactMessageResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount: number;
  };
}

const PAGE_SIZE = 20;
/** Tin dài hơn ngưỡng này được rút gọn, bấm "Xem thêm" để đọc đủ. */
const PREVIEW_LENGTH = 200;

const pad = (n: number) => String(n).padStart(2, '0');

/** dd/MM/yyyy HH:mm:ss (đủ số 0), theo giờ máy người xem. */
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}:${pad(d.getSeconds())}`;
};

export default function AdminContactsPage() {
  const [data, setData] = useState<ContactListResponse | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [markingId, setMarkingId] = useState<string | null>(null);

  const loadMessages = useCallback(async (targetPage: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ContactListResponse>(
        `/contact-messages?page=${targetPage}&limit=${PAGE_SIZE}`,
      );
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tin nhắn liên hệ');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages(page);
  }, [page, loadMessages]);

  const goToPage = (next: number) => {
    setExpandedIds(new Set());
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleMarkRead = async (id: string) => {
    if (markingId) return;
    setMarkingId(id);
    try {
      await apiFetch(`/contact-messages/${id}/read`, { method: 'PATCH' });
      setData((prev) =>
        prev
          ? {
              items: prev.items.map((m) => (m.id === id ? { ...m, isRead: true } : m)),
              meta: { ...prev.meta, unreadCount: Math.max(0, prev.meta.unreadCount - 1) },
            }
          : prev,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cập nhật trạng thái thất bại');
    } finally {
      setMarkingId(null);
    }
  };

  const messages = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="break-words rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]"
        >
          {error}
        </div>
      )}

      {meta && meta.total > 0 && (
        <p className="text-xs text-[#777777]">
          Tổng <span className="font-bold text-[#15355E]">{meta.total}</span> tin nhắn ·{' '}
          <span className="font-bold text-[#1A73C7]">{meta.unreadCount}</span> chưa đọc
        </p>
      )}

      {isLoading && !data ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải tin nhắn liên hệ...
        </div>
      ) : messages.length === 0 && !error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Chưa có tin nhắn liên hệ nào.
        </div>
      ) : (
        <div className={`space-y-3 ${isLoading ? 'opacity-60' : ''}`}>
          {messages.map((m) => {
            const isLong = m.message.length > PREVIEW_LENGTH;
            const expanded = expandedIds.has(m.id);
            const shown = isLong && !expanded ? `${m.message.slice(0, PREVIEW_LENGTH)}…` : m.message;
            return (
              <article
                key={m.id}
                className={`min-w-0 rounded-2xl border p-4 shadow-xs ${
                  m.isRead ? 'border-slate-200 bg-white' : 'border-[#1A73C7] bg-[#F5FAFF]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-[#15355E] [overflow-wrap:anywhere]">
                      {m.subject || '(Không có tiêu đề)'}
                    </p>
                    <p className="mt-0.5 break-words text-xs text-[#777777] [overflow-wrap:anywhere]">
                      {m.fullName.trim() || '(Không có tên)'} · {m.email} · {m.phone}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!m.isRead && (
                      <span className="rounded-full bg-[#1A73C7] px-2.5 py-1 text-[10px] font-bold text-white">
                        Mới
                      </span>
                    )}
                    <span className="text-[11px] text-[#777777]">{formatDate(m.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-xs text-[#333333] [overflow-wrap:anywhere]">
                  {shown.trim() ? shown : '(Không có nội dung)'}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {isLong && (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(m.id)}
                      className="rounded-lg px-1 py-1 text-xs font-bold text-[#1A73C7] hover:underline"
                    >
                      {expanded ? 'Thu gọn' : 'Xem thêm'}
                    </button>
                  )}
                  {!m.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(m.id)}
                      disabled={markingId === m.id}
                      className="rounded-lg border border-[#1A73C7] px-3 py-1.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF] disabled:opacity-60"
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <nav aria-label="Phân trang tin nhắn liên hệ" className="flex items-center justify-center gap-3 pb-2">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1 || isLoading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#15355E] hover:bg-slate-50 disabled:opacity-50"
          >
            Trang trước
          </button>
          <span className="text-xs font-semibold text-[#555555]">
            Trang {meta.page} / {meta.totalPages}
          </span>
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page >= meta.totalPages || isLoading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#15355E] hover:bg-slate-50 disabled:opacity-50"
          >
            Trang sau
          </button>
        </nav>
      )}
    </div>
  );
}
