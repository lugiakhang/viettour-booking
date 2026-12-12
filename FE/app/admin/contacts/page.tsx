'use client';

import { useEffect, useState } from 'react';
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

const formatDate = (iso: string) => new Date(iso).toLocaleString('vi-VN');

export default function AdminContactsPage() {
  const [messages, setMessages] = useState<ContactMessageResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ContactMessageResponse[]>('/contact-messages');
      setMessages(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tin nhắn liên hệ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await apiFetch(`/contact-messages/${id}/read`, { method: 'PATCH' });
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Cập nhật trạng thái thất bại');
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải tin nhắn liên hệ...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Chưa có tin nhắn liên hệ nào.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <article
              key={m.id}
              className={`rounded-2xl border p-4 shadow-xs ${
                m.isRead ? 'border-slate-200 bg-white' : 'border-[#1A73C7] bg-[#F5FAFF]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#15355E]">{m.subject || '(Không có tiêu đề)'}</p>
                  <p className="mt-0.5 text-xs text-[#777777]">
                    {m.fullName} · {m.email} · {m.phone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!m.isRead && (
                    <span className="rounded-full bg-[#1A73C7] px-2.5 py-1 text-[10px] font-bold text-white">
                      Mới
                    </span>
                  )}
                  <span className="text-[11px] text-[#777777]">{formatDate(m.createdAt)}</span>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-xs text-[#333333]">{m.message}</p>
              {!m.isRead && (
                <button
                  type="button"
                  onClick={() => handleMarkRead(m.id)}
                  className="mt-3 rounded-lg border border-[#1A73C7] px-3 py-1.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF]"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
