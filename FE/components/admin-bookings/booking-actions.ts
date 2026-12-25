export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
export type BookingNextStatus = Exclude<BookingStatus, 'pending'>;
export type ProofReviewStatus = 'pending' | 'approved' | 'rejected';

export interface AdminBookingPassenger {
  name: string;
  type: 'adult' | 'child' | 'infant';
}

export interface AdminBookingItem {
  id: string;
  bookingCode: string;
  tourName: string;
  bookerName: string;
  bookerPhone: string;
  bookerEmail: string;
  /** Email tài khoản đã tạo đơn (khác email người đặt khi đặt hộ). */
  accountEmail: string;
  note: string;
  createdAtLabel: string;
  departureDate: string;
  /** `YYYY-MM-DD`, để so với hôm nay. */
  departureDay: string;
  guests: number;
  infants: number;
  passengers: AdminBookingPassenger[];
  totalPrice: number;
  status: BookingStatus;
  /** Đường dẫn BE lưu; ảnh tải qua API có đăng nhập, giá trị đổi khi khách tải lại. */
  paymentProofUrl: string | null;
  paymentProofId: string | null;
  paymentProofStatus: ProofReviewStatus | null;
}

export const PROOF_STATUS_LABEL: Record<ProofReviewStatus, string> = {
  pending: 'Chờ kiểm tra',
  approved: 'Hợp lệ',
  rejected: 'Không hợp lệ',
};

export const PROOF_STATUS_STYLE: Record<ProofReviewStatus, string> = {
  pending: 'bg-[#FFF3E0] text-[#B45309]',
  approved: 'bg-[#E8F7EC] text-[#2E9E52]',
  rejected: 'bg-[#FDEAEA] text-[#D6372F]',
};

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Chờ duyệt',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  rejected: 'Từ chối',
  cancelled: 'Đã hủy',
};

export const PASSENGER_TYPE_LABEL: Record<AdminBookingPassenger['type'], string> = {
  adult: 'Người lớn',
  child: 'Trẻ em',
  infant: 'Em bé',
};

export interface BookingActionDef {
  next: BookingNextStatus;
  label: string;
  tone: 'success' | 'danger' | 'info' | 'neutral';
}

/**
 * Các thao tác được phép theo bảng chuyển trạng thái của BE (BE vẫn là nguồn đúng):
 * pending -> confirmed/rejected/cancelled, confirmed -> completed/cancelled,
 * rejected/cancelled/completed không đổi được nữa.
 * Đơn chờ duyệt hiện Duyệt/Từ chối; khách tự hủy ở trang của khách nên không có nút Hủy ở đây.
 */
export function availableActions(status: BookingStatus): BookingActionDef[] {
  if (status === 'pending') {
    return [
      { next: 'confirmed', label: 'Duyệt', tone: 'success' },
      { next: 'rejected', label: 'Từ chối', tone: 'danger' },
    ];
  }
  if (status === 'confirmed') {
    return [
      { next: 'completed', label: 'Hoàn thành', tone: 'info' },
      { next: 'cancelled', label: 'Hủy đơn', tone: 'neutral' },
    ];
  }
  return [];
}
