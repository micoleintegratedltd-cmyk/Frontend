import { Plus } from 'lucide-react';
import howItWorksImage from '@/assets/images/landing/how-it-works-laptop.jpg';
import { Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

const STEPS = [
  {
    title: 'Search or post a project',
    text: 'Type or speak what you need, in English, Pidgin, Yoruba, Igbo or Hausa.',
  },
  {
    title: 'Book a visit, then get a quote',
    text: 'Check verified profiles, real reviews and prices, then book in a few taps.',
  },
  {
    title: 'Pay safely, release when done',
    text: 'Your money sits in escrow until you confirm the work is complete.',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white px-5 py-16 sm:px-10 lg:py-22">
      <div className="mx-auto flex w-full max-w-312 flex-col items-center gap-10 lg:flex-row lg:gap-18">
        <img
          src={howItWorksImage}
          alt="A woman on her sofa browsing AskMico on a laptop"
          className="aspect-35/32 w-full rounded-xl object-cover lg:w-140 lg:shrink-0"
        />
        <div className="flex flex-1 flex-col items-start">
          <p className="text-label font-bold tracking-wider text-primary uppercase">
            How AskMico works
          </p>
          <h2 className="mt-4 max-w-140 text-3xl font-extrabold tracking-tight text-ink sm:text-title">
            Book with confidence in three steps
          </h2>
          <ol className="mt-8 flex flex-col gap-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-lg font-bold text-white">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                  <p className="text-control">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={ROUTES.signup} leftIcon={<Plus />}>
              Post a project
            </Button>
            <Button to={ROUTES.providers} variant="secondary">
              Browse providers
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
