import { InfoPage } from '@/components/layout/InfoPage';

export const metadata = { title: 'Chính sách bảo mật | VietTour' };

const SECTIONS = [
  {
    heading: 'Dữ liệu được lưu',
    body: 'Thông tin tài khoản (họ tên, email, số điện thoại, ngày sinh, giới tính, địa chỉ, ảnh đại diện), đơn đặt tour (người đặt, hành khách, ghi chú), ảnh biên lai, đánh giá, tour yêu thích và tin nhắn liên hệ. Mật khẩu được lưu ở dạng đã băm.',
  },
  {
    heading: 'Ai xem được',
    body: 'Ảnh biên lai chỉ chủ đơn, nhân viên và quản trị viên xem được. Nhân viên và quản trị viên xem được thông tin đơn để xử lý. Đánh giá, tên và ảnh đại diện của người đánh giá hiển thị công khai.',
  },
  {
    heading: 'Trợ lý chat',
    body: 'Câu hỏi gửi cho trợ lý chat được chuyển tới dịch vụ AI bên ngoài (OpenRouter) để trả lời. Đừng nhập thông tin riêng tư vào khung chat.',
  },
  {
    heading: 'Lưu trên trình duyệt',
    body: 'Trình duyệt giữ mã đăng nhập để bạn không phải đăng nhập lại; đăng xuất sẽ xóa mã này.',
  },
];

export default function PrivacyPage() {
  return <InfoPage title="Chính sách bảo mật" sections={SECTIONS} />;
}
