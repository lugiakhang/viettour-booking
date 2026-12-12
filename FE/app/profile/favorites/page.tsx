import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProfileBanner } from '@/components/profile/ProfileBanner';
import { ProfileSidebar } from '@/components/profile/ProfileSidebar';
import { FavoritesList } from '@/components/profile/FavoritesList';

export default function ProfileFavoritesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <ProfileBanner />

        <section className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
            <ProfileSidebar activeTab="favorites" />
            <FavoritesList />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
