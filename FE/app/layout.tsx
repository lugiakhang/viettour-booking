import type { Metadata } from "next";
import "./globals.css";
import { ChatWidget } from "@/components/chat-widget/ChatWidget";
import { AuthProvider } from "@/lib/auth-context";
import { FavoritesProvider } from "@/lib/favorites-context";

export const metadata: Metadata = {
  title: "VietTour — Khám phá du lịch Việt Nam",
  description:
    "Website bán tour du lịch trong nước uy tín, lịch khởi hành đa dạng cùng trợ lý AI tư vấn 24/7.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#333333]">
        <AuthProvider>
          <FavoritesProvider>
            {children}
            <ChatWidget />
          </FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
