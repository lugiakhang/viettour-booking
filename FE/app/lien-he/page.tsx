import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ContactHero } from '@/components/contact/ContactHero';
import { ContactFormSection } from '@/components/contact/ContactFormSection';
import { ContactInfoSidebar } from '@/components/contact/ContactInfoSidebar';
import { ContactFaqSection } from '@/components/contact/ContactFaqSection';

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <ContactHero />

        <section className="mx-auto w-full max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <ContactFormSection />
            <ContactInfoSidebar />
          </div>
        </section>

        <ContactFaqSection />
      </main>
      <Footer />
    </div>
  );
}
