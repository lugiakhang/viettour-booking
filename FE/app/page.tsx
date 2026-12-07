import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/home/HeroSection';
import { FeaturedDestinations } from '@/components/home/FeaturedDestinations';
import { PopularTours } from '@/components/home/PopularTours';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { UpcomingSchedules } from '@/components/home/UpcomingSchedules';
import { Testimonials } from '@/components/home/Testimonials';
import { PromoBanner } from '@/components/home/PromoBanner';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturedDestinations />
        <PopularTours />
        <WhyChooseUs />
        <UpcomingSchedules />
        <Testimonials />
        <PromoBanner />
      </main>
      <Footer />
    </div>
  );
}
