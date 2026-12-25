const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const TOO_LARGE_MESSAGE = 'Ảnh quá lớn, vui lòng chọn ảnh tối đa 5MB.';

/** Lỗi tải ảnh đã có sẵn câu tiếng Việt để hiện cho người dùng. */
export class UploadError extends Error {}

/** Kiểm tra trước khi gửi để báo rõ lý do ngay. */
export function checkImageFile(file: File): string | null {
  if (!file.type.startsWith('image/')) return `"${file.name}" không phải file ảnh, vui lòng chọn ảnh JPG hoặc PNG.`;
  if (file.size > MAX_IMAGE_BYTES) return TOO_LARGE_MESSAGE;
  return null;
}

export async function toUploadError(res: Response, fallback: string): Promise<UploadError> {
  if (res.status === 413) return new UploadError(TOO_LARGE_MESSAGE);
  const body = (await res.json().catch(() => null)) as { message?: unknown } | null;
  const message = body?.message;
  // Chỉ hiện câu tiếng Việt của BE, không để chữ kỹ thuật tiếng Anh lọt ra.
  return new UploadError(typeof message === 'string' && /[à-ỹ]/i.test(message) ? message : fallback);
}
