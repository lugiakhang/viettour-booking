const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'viettour_access_token';
const AUTH_NOTICE_KEY = 'viettour_auth_notice';
const REQUEST_TIMEOUT_MS = 30000;

export const SESSION_EXPIRED_MESSAGE = 'Phiên đăng nhập đã hết hạn hoặc tài khoản đã bị khóa';
export const FORBIDDEN_MESSAGE = 'Bạn không có quyền thực hiện thao tác này';
export const TOO_MANY_REQUESTS_MESSAGE = 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút';
export const SERVER_ERROR_MESSAGE = 'Máy chủ đang gặp sự cố, vui lòng thử lại sau';
export const NETWORK_ERROR_MESSAGE = 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại';
export const TIMEOUT_ERROR_MESSAGE = 'Máy chủ phản hồi quá lâu, vui lòng thử lại';
/** Phát khi phiên đăng nhập bị BE từ chối (401) để AuthProvider đưa trạng thái về "chưa đăng nhập". */
export const AUTH_EXPIRED_EVENT = 'viettour:auth-expired';

export class ApiError extends Error {
  statusCode: number;
  /** Số giây phải chờ trước khi thử lại (từ header Retry-After), nếu BE có gửi. */
  retryAfterSeconds?: number;

  constructor(message: string, statusCode: number, retryAfterSeconds?: number) {
    super(message);
    this.statusCode = statusCode;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const VIETNAMESE_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const GENERIC_ENGLISH: Record<string, string> = {
  'Bad Request': 'Dữ liệu gửi lên không hợp lệ',
  'Not Found': 'Không tìm thấy dữ liệu yêu cầu',
  'Internal server error': SERVER_ERROR_MESSAGE,
  'Bad Gateway': SERVER_ERROR_MESSAGE,
  'Service Unavailable': SERVER_ERROR_MESSAGE,
};

/** Không để chữ kỹ thuật tiếng Anh của framework (Forbidden resource, ThrottlerException...) lọt ra giao diện. */
function toVietnameseMessage(status: number, raw: string | null): string {
  const message = raw?.trim() || '';
  const isVietnamese = VIETNAMESE_CHARS.test(message);
  if (status === 401) return isVietnamese ? message : SESSION_EXPIRED_MESSAGE;
  if (status === 403) return isVietnamese ? message : FORBIDDEN_MESSAGE;
  if (status === 429) return isVietnamese ? message : TOO_MANY_REQUESTS_MESSAGE;
  if (status >= 500) return isVietnamese ? message : SERVER_ERROR_MESSAGE;
  if (!message) return `Lỗi không xác định (HTTP ${status})`;
  return GENERIC_ENGLISH[message] ?? message;
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
}

/** Lưu thông báo để trang đăng nhập hiện lại sau khi bị đưa về (sống hết phiên tab). */
export function setAuthNotice(message: string) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(AUTH_NOTICE_KEY, message);
}

/** Xem thông báo đang chờ (không xóa). */
export function peekAuthNotice(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(AUTH_NOTICE_KEY);
}

/** Xóa thông báo đã hiện để không hiện lại ở lần mở trang đăng nhập sau. */
export function clearAuthNotice() {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(AUTH_NOTICE_KEY);
}

/** Dữ liệu cũ lưu `http://localhost:<cổng>/uploads/...`: chỉ giữ phần đường dẫn để ghép API hiện tại. */
export function toRelativeUpload(url: string): string {
  return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/uploads\/)/i, '');
}

/** Ảnh BE lưu trả đường dẫn tương đối `/uploads/...` — ghép domain BE để trình duyệt tải đúng chỗ. */
export function resolveMediaUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const url = toRelativeUpload(rawUrl);
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
  /**
   * Khi BE trả 401 cho yêu cầu có kèm token: `redirect` (mặc định) xóa token và đưa về /dang-nhap kèm
   * thông báo; `ignore` chỉ xóa token rồi ném lỗi (dùng cho lệnh kiểm tra phiên ngầm ở trang công khai).
   */
  onUnauthorized?: 'redirect' | 'ignore';
}

export async function apiFetch<T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, skipAuth, headers, onUnauthorized = 'redirect', ...rest } = options;
  const token = skipAuth ? null : getAuthToken();

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined),
  };
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    const timedOut = err instanceof DOMException && (err.name === 'TimeoutError' || err.name === 'AbortError');
    throw new ApiError(timedOut ? TIMEOUT_ERROR_MESSAGE : NETWORK_ERROR_MESSAGE, 0);
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const rawMessage =
      data && typeof data === 'object' && 'message' in data
        ? Array.isArray((data as { message: unknown }).message)
          ? (data as { message: string[] }).message.join(', ')
          : String((data as { message: unknown }).message)
        : null;
    const retryAfter = Number(response.headers.get('retry-after'));

    // 401 với yêu cầu đã gửi token = phiên hết hạn / tài khoản bị khóa / bị xóa: dọn token và đưa về đăng nhập.
    if (response.status === 401 && token) {
      clearAuthToken();
      setAuthNotice(SESSION_EXPIRED_MESSAGE);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
        if (onUnauthorized === 'redirect' && window.location.pathname !== '/dang-nhap') {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/dang-nhap'; // tải cứng để xóa sạch state phía client của phiên cũ
        }
      }
    }

    throw new ApiError(
      toVietnameseMessage(response.status, rawMessage),
      response.status,
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    );
  }

  return data as T;
}
