'use client';

import { useState } from 'react';

/** Ảnh đại diện thật của người đánh giá; không có (hoặc ảnh hỏng) thì hiện chữ cái đầu của tên. */
export function ReviewerAvatar({ src, name, className }: { src: string; name: string; className: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && src !== failedSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ảnh do BE phục vụ
      <img
        src={src}
        alt={name}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={name}
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#1A73C7] text-base font-bold text-white ${className}`}
    >
      {name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || '?'}
    </span>
  );
}
