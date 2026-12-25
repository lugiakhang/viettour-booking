'use client';

import { useEffect, useState } from 'react';
import { getAuthToken } from '@/lib/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/**
 * Ảnh biên lai cần đăng nhập mới xem được, nên tải kèm token rồi đổi thành địa chỉ blob.
 * `version` là đường dẫn file đang lưu: khách tải lại thì tải ảnh mới.
 */
export function useProofImage(bookingId: string, version: string | null) {
  const [result, setResult] = useState<{ key: string; url: string | null } | null>(null);
  const key = `${bookingId}|${version}`;

  useEffect(() => {
    if (!version) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    const requestKey = `${bookingId}|${version}`;
    fetch(`${API_BASE_URL}/bookings/${bookingId}/payment-proof/image`, {
      headers: { Authorization: `Bearer ${getAuthToken() ?? ''}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Không tải được ảnh');
        const blob = await res.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setResult({ key: requestKey, url: objectUrl });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: requestKey, url: null });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setResult(null);
    };
  }, [bookingId, version]);

  const current = result?.key === key ? result : null;
  return { url: current?.url ?? null, failed: current !== null && current.url === null };
}
