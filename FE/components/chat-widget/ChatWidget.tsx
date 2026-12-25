'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useRef, useState, type FormEvent } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const MAX_MESSAGE_LENGTH = 5000;
const FALLBACK_ERROR = 'Chatbot đang bận, bạn thử lại sau ít phút nhé.';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const GREETING: ChatMessage = {
  role: 'assistant',
  content: 'Xin chào! Mình là trợ lý VietTour, bạn cần tư vấn tour hay lịch khởi hành nào không?',
};

// Trang quản trị không hiện bong bóng chat (che các nút ở góc phải). usePathname() cần Suspense khi prerender.
export function ChatWidget() {
  return (
    <Suspense fallback={null}>
      <CustomerChatWidget />
    </Suspense>
  );
}

function CustomerChatWidget() {
  const isAdminPage = usePathname().startsWith('/admin');
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setErrorMessage('');
    setSending(true);
    scrollToBottom();

    try {
      const res = await fetch(`${API_URL}/chatbot/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });

      if (!res.ok) {
        // BE trả lỗi tiếng Việt dễ hiểu (chưa cấu hình, quá dài, tạm ngừng...) thì hiện đúng chữ đó.
        const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
        const serverMessage = Array.isArray(body?.message) ? body?.message.join(', ') : body?.message;
        throw new Error(
          res.status === 400 || res.status === 503 ? (serverMessage ?? FALLBACK_ERROR) : FALLBACK_ERROR,
        );
      }

      const data = (await res.json()) as { reply?: string };
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply ?? 'Xin lỗi, hiện tại tôi chưa thể trả lời.' },
      ]);
    } catch (err) {
      setErrorMessage(err instanceof Error && err.message ? err.message : FALLBACK_ERROR);
    } finally {
      setSending(false);
      scrollToBottom();
    }
  };

  if (isAdminPage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[480px] w-[340px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[360px]">
          <div className="flex items-center justify-between bg-[#15355E] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                <svg className="h-4.5 w-4.5 text-[#F97316]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a9 9 0 0 0-9 9c0 1.8.55 3.47 1.5 4.86L3 21l5.3-1.46A9 9 0 1 0 12 2Zm-3.5 9.8a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm3.5 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm3.5 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold leading-none">Trợ lý VietTour</p>
                <p className="text-[11px] text-slate-300">Luôn sẵn sàng tư vấn</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng khung chat"
              className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overflow-x-hidden bg-[#F8FAFC] p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`min-w-0 max-w-[85%] whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto rounded-br-sm bg-[#F97316] text-white'
                    : 'rounded-bl-sm bg-white text-[#333333] shadow-xs'
                }`}
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 shadow-xs">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#777777] [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#777777] [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#777777]" />
              </div>
            )}
            {errorMessage && (
              <div role="alert" className="break-words rounded-xl bg-[#FDEAEA] px-3.5 py-2.5 text-[11px] font-semibold text-[#D6372F]">
                {errorMessage}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-slate-200 p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Nhập câu hỏi của bạn..."
              className="min-w-0 flex-1 rounded-full border border-slate-200 px-3.5 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Gửi tin nhắn"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F97316] text-white hover:bg-[#ea660c] disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 20v-6l8-2-8-2V4l19 8-19 8Z" />
              </svg>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Đóng chat' : 'Mở chat tư vấn'}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F97316] text-white shadow-lg transition hover:bg-[#ea660c]"
      >
        {open ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a9 9 0 0 0-9 9c0 1.8.55 3.47 1.5 4.86L3 21l5.3-1.46A9 9 0 1 0 12 2Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
