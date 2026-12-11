'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

type LoadState = 'loading' | 'ready' | 'error';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface ChatbotConfigResponse {
  systemPrompt: string;
  hasApiKey: boolean;
}

export function ChatbotConfigForm() {
  const [systemPrompt, setSystemPrompt] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    apiFetch<ChatbotConfigResponse>('/chatbot-config')
      .then((data) => {
        setSystemPrompt(data.systemPrompt ?? '');
        setHasApiKey(Boolean(data.hasApiKey));
        setLoadState('ready');
      })
      .catch((err) => {
        setErrorMessage(err instanceof ApiError ? err.message : 'Không thể tải cấu hình chatbot.');
        setLoadState('error');
      });
  }, []);

  const handleSave = async () => {
    setSaveState('saving');
    setErrorMessage('');
    try {
      const data = await apiFetch<ChatbotConfigResponse>('/chatbot-config', {
        method: 'PATCH',
        body: apiKey.trim() ? { systemPrompt, apiKey: apiKey.trim() } : { systemPrompt },
      });
      setHasApiKey(Boolean(data.hasApiKey));
      setApiKey('');
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Không thể lưu cấu hình chatbot.');
      setSaveState('error');
    }
  };

  return (
    <div className="space-y-5">
      {loadState === 'loading' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải cấu hình chatbot...
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FDEAEA] bg-[#FFF8F8] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2 1 21h22L12 2Zm0 6a1.1 1.1 0 0 1 1.1 1.1v5a1.1 1.1 0 1 1-2.2 0v-5A1.1 1.1 0 0 1 12 8Zm0 8.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
          </svg>
          {errorMessage}
        </div>
      )}

      {loadState === 'ready' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-[#15355E]">System Prompt chatbot</h2>
          <p className="mt-1 text-xs text-[#777777]">
            Nội dung này quyết định cách chatbot tư vấn khách hàng trên toàn bộ website.
          </p>
          <textarea
            rows={6}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="mt-3 w-full rounded-lg border border-slate-300 p-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
          />
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h2 className="text-sm font-bold text-[#15355E]">OpenRouter API Key</h2>
            <p className="mt-1 text-xs text-[#777777]">
              Dán key thật để chatbot trả lời bằng AI. Key được lưu trong hệ thống, không hiển thị lại sau khi lưu.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  hasApiKey ? 'bg-[#E8F7EC] text-[#2E9E52]' : 'bg-[#FDEAEA] text-[#D6372F]'
                }`}
              >
                {hasApiKey ? 'Đã cấu hình' : 'Chưa cấu hình'}
              </span>
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasApiKey ? '•••••••••••• (dán key mới để thay)' : 'Dán OpenRouter API Key vào đây'}
              autoComplete="off"
              className="mt-3 w-full rounded-lg border border-slate-300 p-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div className="mt-3 flex items-center justify-end gap-3">
            {saveState === 'saved' && (
              <span className="text-xs font-bold text-[#2E9E52]">Đã lưu thành công</span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saveState === 'saving'}
              className="rounded-xl bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:opacity-60"
            >
              {saveState === 'saving' ? 'Đang lưu...' : 'Lưu cấu hình'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
