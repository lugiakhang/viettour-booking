'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { FALLBACK_THUMBNAIL, resolveImageSrc } from '@/lib/tour-adapter';

type TourImageProps = Omit<ImageProps, 'src'> & { src: string | null | undefined };

/**
 * Ảnh tour qua next/image (tối ưu, kể cả ảnh upload ở /uploads của API). Địa chỉ ảnh lạ (host chưa
 * khai báo trong next.config.ts) hoặc ảnh tải lỗi sẽ được thay bằng ảnh dự phòng thay vì làm vỡ
 * trang hay hiện ô ảnh hỏng.
 */
export function TourImage({ src, alt, ...rest }: TourImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolved = resolveImageSrc(src);
  const finalSrc = failedSrc === resolved ? FALLBACK_THUMBNAIL : resolved;

  return (
    <Image
      {...rest}
      // Ảnh upload tải thẳng từ API: Next không tối ưu được khi API chạy bằng IP nội bộ (LAN).
      unoptimized={finalSrc.includes('/uploads/')}
      src={finalSrc}
      alt={alt}
      onError={() => {
        if (finalSrc !== FALLBACK_THUMBNAIL) setFailedSrc(resolved);
      }}
    />
  );
}
