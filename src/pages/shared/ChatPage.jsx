import { MessageCircle, Mic, Plus, User } from 'lucide-react';
import voiceNoteImage from '@/assets/images/landing/whatsapp-voice-note.jpg';
import WhatsAppChat from '@/components/landing/WhatsAppChat';
import PublicLayout from '@/components/layout/PublicLayout';
import { Button } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { ROUTES } from '@/routes/paths';
import { getWhatsAppPreview } from '@/services/landingService';

const POINTS = [
  { icon: <User />, text: 'Existing users: your account is matched and verified automatically' },
  { icon: <Plus />, text: 'New users: create an account right in the chat' },
  { icon: <Mic />, text: 'Send voice notes in English, Pidgin, Yoruba, Igbo or Hausa' },
];

function sampleMessages(user) {
  return [
    {
      from: 'mico',
      text: 'Hi! I’m Mico 👋 I can help you find a trusted artisan or business.',
    },
    { from: 'me', text: 'Hi, I need a plumber in Lekki' },
    {
      from: 'mico',
      text: `I found your AskMico account (${user.name}, ${user.phoneMasked}). Verified ✓`,
    },
    {
      from: 'mico',
      text: 'What would you like to do?\n1. Post a project\n2. Search for a service\n3. Track a booking',
    },
    { from: 'me', text: '1' },
  ];
}

export default function ChatPage() {
  const { data: preview } = useServiceData(getWhatsAppPreview);
  const whatsApp = useWhatsApp();

  return (
    <PublicLayout className="px-5 pt-10 pb-16 sm:px-10 lg:pt-17">
      <div className="mx-auto grid w-full max-w-320 grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col items-start lg:col-span-5">
          <p className="rounded-full bg-success-soft px-2.5 py-1 text-sm font-medium text-success">
            Same marketplace, on WhatsApp
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-title">
            Chat with Mico, our assistant, on WhatsApp
          </h1>
          <p className="mt-6 text-lead">
            Post a project, search for services and track bookings by chat or voice note. If you
            already have an account, we match it by phone number so your projects and permissions
            carry over.
          </p>
          <ul className="mt-6 flex flex-col gap-4">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-control text-ink">
                <span className="flex shrink-0 text-primary *:size-5">{point.icon}</span>
                {point.text}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsApp.link ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!whatsApp.link}
              className="inline-flex h-13 items-center gap-2 rounded-md bg-primary px-5 text-control font-semibold text-white shadow-button transition-colors hover:bg-primary/90"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
              Open WhatsApp chat
            </a>
            <Button to={ROUTES.home} variant="secondary">
              Use the website instead
            </Button>
          </div>
        </div>

        <img
          src={voiceNoteImage}
          alt="A man sending a voice note on his phone"
          className="hidden h-110 w-full rounded-xl object-cover sm:block lg:col-span-3"
        />

        {preview && (
          <div className="w-full rounded-xl bg-border/30 p-2 lg:col-span-4">
            <WhatsAppChat
              title="AskMico"
              status="online"
              ownTone="whatsapp"
              avatarTone="primary"
              messages={sampleMessages(preview.user)}
              className="min-h-108 shadow-none"
            />
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
