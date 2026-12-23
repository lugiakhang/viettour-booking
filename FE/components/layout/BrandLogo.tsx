import Image from 'next/image';

interface BrandLogoProps {
  /** Kích thước hiển thị, đơn vị px. */
  size?: number;
  /** Nền tối: lót nền tròn trắng để chữ xanh trong logo không bị chìm. */
  onDark?: boolean;
}

/** Logo VietTour dùng chung cho header, footer, trang đăng nhập và trang quản trị. */
export function BrandLogo({ size = 48, onDark = false }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={size}
      height={size}
      className={onDark ? 'shrink-0 rounded-full bg-white' : 'shrink-0'}
    />
  );
}
