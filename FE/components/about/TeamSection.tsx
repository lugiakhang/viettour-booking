import Image from 'next/image';
import { TEAM_MEMBERS } from '@/data/about-mock';
import { SectionHeading } from './SectionHeading';

export function TeamSection() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
      <SectionHeading
        eyebrow="Đội ngũ của chúng tôi"
        title="Những con người tạo nên VietTour"
        description="Đội ngũ chuyên nghiệp, tận tâm và luôn sẵn sàng đồng hành cùng bạn trên mọi hành trình."
      />

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM_MEMBERS.map((member) => (
          <div
            key={member.id}
            className="rounded-xl border border-slate-100 bg-white p-6 text-center shadow-sm transition hover:shadow-md"
          >
            <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full">
              <Image src={member.avatarUrl} alt={member.name} fill sizes="80px" className="object-cover" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#15355E]">{member.name}</h3>
            <p className="text-sm text-[#777777]">{member.role}</p>
            <p className="mt-3 text-sm italic text-[#555555]">&ldquo;{member.quote}&rdquo;</p>
          </div>
        ))}
      </div>
    </section>
  );
}
