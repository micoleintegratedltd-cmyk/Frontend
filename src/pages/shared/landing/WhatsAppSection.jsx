import { Loader, MessageCircle, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router';
import WhatsAppChat from '@/components/landing/WhatsAppChat';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { ROUTES } from '@/routes/paths';

const BENEFITS = [
  { icon: <Loader />, text: 'Mico asks the right questions and writes your project for you' },
  { icon: <User />, text: 'Matched with verified artisans and businesses near you' },
  { icon: <ShieldCheck />, text: 'Payment still goes through escrow on AskMico' },
];

const MESSAGES = [
  { from: 'me', text: 'Hi, my kitchen sink dey leak since morning. I dey Lekki.', time: '10:02' },
  {
    from: 'mico',
    text: 'Sorry about that! Is the leak under the sink or from the tap? You can send a photo.',
    time: '10:02',
  },
  { from: 'me', text: 'Photo: under the sink', time: '10:03' },
  {
    from: 'mico',
    text: 'Got it. I’ve set up “Fix leaking kitchen sink · Lekki”. 6 verified plumbers nearby. Tap to see who can visit: askmico.ng/p/4821',
    time: '10:03',
  },
];

export default function WhatsAppSection() {
  const whatsApp = useWhatsApp();

  return (
    <section className="px-5 pt-12 pb-16 sm:px-10 lg:pt-18 lg:pb-22">
      <div className="mx-auto flex w-full max-w-312 flex-col items-center gap-10 rounded-xl border border-whatsapp/30 bg-white bg-linear-to-r from-whatsapp/10 to-whatsapp/10 p-6 sm:p-10 lg:flex-row lg:gap-14 lg:px-16 lg:py-14">
        <div className="flex flex-1 flex-col items-start">
          <p className="flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 text-eyebrow text-white uppercase">
            <MessageCircle className="size-4" aria-hidden="true" />
            New · AskMico on WhatsApp
          </p>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-title">
            Set up your project on WhatsApp
          </h2>
          <p className="mt-4 text-lead">
            Chat with Mico, our AI assistant, in English, Pidgin, Yoruba, Igbo or Hausa. Send a
            voice note or photos and Mico sets up your project, then sends you a link to compare
            quotes and pay safely on AskMico.
          </p>
          <ul className="mt-5 flex flex-col gap-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit.text} className="flex items-center gap-3 text-control text-ink">
                <span className="flex size-8.5 shrink-0 items-center justify-center rounded-sm bg-white text-primary *:size-4.5">
                  {benefit.icon}
                </span>
                {benefit.text}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              to={ROUTES.chat}
              className="inline-flex h-13.5 items-center gap-2.5 rounded-md bg-whatsapp px-6 text-lead font-bold text-white transition-colors hover:bg-whatsapp/90"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
              Chat with Mico on WhatsApp
            </Link>
            {whatsApp.number && (
              <span className="text-control text-muted">
                or message{' '}
                <a
                  href={whatsApp.link}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink hover:underline"
                >
                  {whatsApp.number}
                </a>
              </span>
            )}
          </div>
        </div>

        <WhatsAppChat
          title="Mico · AskMico"
          status="AI assistant · online"
          messages={MESSAGES}
          className="w-full max-w-105 shrink-0"
        />
      </div>
    </section>
  );
}
