import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AboutHero } from '@/components/about/AboutHero';
import { BrandStory } from '@/components/about/BrandStory';
import { StatsBar } from '@/components/about/StatsBar';
import { TeamSection } from '@/components/about/TeamSection';
import { CoreValues } from '@/components/about/CoreValues';
import { Partners } from '@/components/about/Partners';
import { CtaBanner } from '@/components/about/CtaBanner';

export const metadata: Metadata = {
  title: 'Giới thiệu | VietTour',
  description:
    'Tìm hiểu về VietTour - hành trình 8 năm mang đến những trải nghiệm du lịch trong nước chất lượng, an toàn và đáng nhớ.',
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <AboutHero />
        <BrandStory />
        <StatsBar />
        <TeamSection />
        <CoreValues />
        <Partners />
        <div className="pb-14">
          <CtaBanner />
        </div>
      </main>
      <Footer />
    </>
  );
}
