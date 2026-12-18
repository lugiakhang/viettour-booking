export type AdminRole = 'admin' | 'staff' | 'customer';

/**
 * Các mục nhân viên (staff) được vào. Khớp theo tiền tố đường dẫn nhưng phải dừng ở ranh giới
 * segment (`/admin/bookings/xyz` khớp `/admin/bookings`, còn `/admin/bookings-x` thì không).
 * `/admin` (Dashboard) chỉ khớp chính nó, nếu không mọi đường dẫn con sẽ khớp theo.
 */
const STAFF_EXACT_PATHS = ['/admin'];
const STAFF_PREFIX_PATHS = ['/admin/tours', '/admin/bookings', '/admin/categories'];

function normalize(pathname: string): string {
  const cleaned = pathname.split(/[?#]/)[0].replace(/\/{2,}/g, '/');
  return cleaned.length > 1 ? cleaned.replace(/\/+$/, '') : cleaned;
}

function isUnder(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

export function canAccessAdminPath(role: AdminRole, pathname: string): boolean {
  const path = normalize(pathname);
  if (!isUnder(path, '/admin')) return false;
  if (role === 'admin') return true;
  if (role === 'staff') {
    return STAFF_EXACT_PATHS.includes(path) || STAFF_PREFIX_PATHS.some((prefix) => isUnder(path, prefix));
  }
  return false;
}
