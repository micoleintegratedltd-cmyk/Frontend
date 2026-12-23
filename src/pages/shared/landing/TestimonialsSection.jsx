import { Quote } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';
import { AppImage } from '@/components/ui';

export default function TestimonialsSection({ testimonials }) {
  return (
    <section className="bg-white px-5 py-16 sm:px-10 lg:py-22">
      <div className="mx-auto w-full max-w-312">
        <SectionHeading eyebrow="Real customers" title="Lagos homes love AskMico" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <li
              key={item.name}
              className="flex flex-col gap-6 rounded-xl border border-border bg-white px-7 pt-7.5 pb-7"
            >
              <Quote className="size-7 rotate-180 fill-primary text-primary" aria-hidden="true" />
              <blockquote className="mt-3 text-lead text-ink">{item.quote}</blockquote>
              <div className="flex items-center gap-3">
                <AppImage src={item.avatar} alt="" className="size-12 shrink-0 rounded-full" />
                <div className="flex flex-col">
                  <span className="font-bold text-ink">{item.name}</span>
                  <span className="text-sm text-muted">
                    {item.area} · <span aria-label="5 stars">★★★★★</span>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
