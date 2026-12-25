import { InfoPage } from '@/components/layout/InfoPage';

export const metadata = { title: 'Điều khoản sử dụng | VietTour' };

const SECTIONS = [
  {
    heading: 'Tài khoản',
    body: 'Bạn cần đăng ký bằng email để đặt tour, lưu tour yêu thích và viết đánh giá. Hãy tự giữ kín mật khẩu. Quản trị viên có thể khóa tài khoản vi phạm.',
  },
  {
    heading: 'Đặt tour và giá',
    body: 'Giá trẻ em (2 – 11 tuổi) bằng 70% giá người lớn, em bé dưới 2 tuổi không tính tiền và không chiếm chỗ. Tuổi được tính tại ngày khởi hành. Đơn mới ở trạng thái chờ duyệt và giữ chỗ trên lịch khởi hành.',
  },
  {
    heading: 'Thanh toán',
    body: 'Thanh toán bằng chuyển khoản theo mã QR rồi tải ảnh biên lai. Nhân viên kiểm tra và duyệt đơn thủ công; trang web không tự thu tiền.',
  },
  {
    heading: 'Hủy đơn',
    body: 'Bạn tự hủy được đơn đang chờ duyệt. Đơn đã xác nhận do nhân viên xử lý. Trang web chưa có quy trình hoàn tiền tự động.',
  },
  {
    heading: 'Đánh giá',
    body: 'Chỉ đơn đã hoàn thành mới được đánh giá, mỗi đơn một lần. Nội dung đánh giá hiển thị công khai kèm tên và ảnh đại diện của bạn.',
  },
];

export default function TermsPage() {
  return <InfoPage title="Điều khoản sử dụng" sections={SECTIONS} />;
}
