import { CircleCheck, Loader, ShieldCheck, Star } from 'lucide-react';
import { Logo } from '@/components/ui';
import avatar from '@/assets/images/testimonial-avatar.png';
import { cn } from '@/utils/cn';

const BENEFITS = [
  { Icon: ShieldCheck, text: 'SafeDeal milestone payments protect every job' },
  { Icon: CircleCheck, text: 'Field verifiers check every artisan, agency and vendor' },
  { Icon: Loader, text: 'Set up in about 2 minutes' },
];

const AUDIENCES = ['Artisans', 'Clients', 'SMEs', 'Agencies', 'Vendors', 'Field verifiers'];

export default function BrandPanel({ eyebrow, headline, subtext, logoSrc, className }) {
  return (
    <aside
      className={cn(
        'sticky top-0 min-h-screen w-150 shrink-0 flex-col justify-between gap-12 self-start overflow-hidden px-14 py-12 text-white',
        'bg-linear-128 from-navy from-7% via-cobalt via-46% to-primary to-79%',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-56 -right-48 size-128 rounded-full bg-sky/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 -left-56 size-128 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative flex items-center gap-4">
        <Logo src={logoSrc} tone="light" />
        <span className="rounded-full border border-white/22 bg-white/12 px-3 py-1 text-eyebrow uppercase">
          {eyebrow}
        </span>
      </div>

      <div className="relative flex flex-col">
        <h2 className="text-display whitespace-pre-line">{headline}</h2>
        <p className="mt-5 text-lead text-white/78">{subtext}</p>

        <ul className="mt-9 flex flex-col gap-3.5">
          {BENEFITS.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-4 text-control font-medium">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-white/10 text-accent">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <p className="mt-8 text-overline text-white/70 uppercase">Built for</p>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {AUDIENCES.map((audience) => (
            <li
              key={audience}
              className="rounded-full border border-white/22 bg-white/14 px-3.5 py-1.5 text-label"
            >
              {audience}
            </li>
          ))}
        </ul>
      </div>

      <figure className="relative flex flex-col gap-4 rounded-xl border border-white/18 bg-white/8 p-6 backdrop-blur-md">
        <div className="flex gap-1 text-accent" aria-label="Rated 5 out of 5">
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} className="size-4 fill-current" aria-hidden="true" />
          ))}
        </div>
        <blockquote className="text-lead">
          “We book repairs, order materials and pay safely in one place. AskMico now handles
          maintenance across our three branches.”
        </blockquote>
        <figcaption className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={avatar} alt="" className="size-11 rounded-full object-cover" />
            <div>
              <p className="text-control font-bold">Ngozi Eze</p>
              <p className="text-sm text-white/70">Operations lead, SME · Lagos</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-accent">25,000+</p>
            <p className="text-xs text-white/70">verified members</p>
          </div>
        </figcaption>
      </figure>
    </aside>
  );
}
