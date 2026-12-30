import { Bell, Clock, Mail, MessageCircle, Smartphone } from 'lucide-react';
import { Input } from '@/components/ui';
import OnboardingSection from './OnboardingSection';
import ToggleRow from './ToggleRow';

const CHANNELS = [
  {
    key: 'inApp',
    icon: <Bell />,
    title: 'In-app notifications',
    description: 'Quotes, bookings and job updates inside AskMico',
  },
  {
    key: 'email',
    icon: <Mail />,
    title: 'Email notifications',
    description: 'Receipts, booking summaries and weekly tips',
  },
  {
    key: 'sms',
    icon: <Smartphone />,
    title: 'SMS notifications',
    description: 'Urgent updates like arrival times and payments',
  },
  {
    key: 'whatsapp',
    icon: <MessageCircle />,
    title: 'WhatsApp updates',
    description: 'Get updates from Mico on WhatsApp',
  },
];

export default function NotificationFields({ notifications, onChange }) {
  return (
    <>
      <OnboardingSection className="py-2 sm:py-3" contentClassName="divide-y divide-border">
        {CHANNELS.map((channel) => (
          <ToggleRow
            key={channel.key}
            icon={channel.icon}
            title={channel.title}
            description={channel.description}
            checked={notifications[channel.key]}
            onChange={(checked) => onChange({ [channel.key]: checked })}
          />
        ))}
      </OnboardingSection>

      <OnboardingSection title="Quiet hours">
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Input
            label="From"
            type="time"
            leftIcon={<Clock />}
            value={notifications.quietFrom}
            onChange={(event) => onChange({ quietFrom: event.target.value })}
          />
          <Input
            label="To"
            type="time"
            leftIcon={<Clock />}
            value={notifications.quietTo}
            onChange={(event) => onChange({ quietTo: event.target.value })}
          />
        </div>
      </OnboardingSection>
    </>
  );
}
