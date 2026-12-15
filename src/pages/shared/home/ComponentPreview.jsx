import { useState } from 'react';
import { ArrowRight, Mail, MapPin, ShieldCheck, Star, Wallet, Wrench } from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  IconBadge,
  Input,
  Select,
  StatusPill,
  Switch,
} from '@/components/ui';

const STATES = [
  { value: 'lagos', label: 'Lagos' },
  { value: 'abuja', label: 'Abuja (FCT)' },
  { value: 'rivers', label: 'Rivers' },
];

function PreviewCard({ title, children }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-5 p-6">
      <h2 className="text-overline text-muted uppercase">{title}</h2>
      {children}
    </Card>
  );
}

/** A few shared components from src/components/ui, so the theme can be checked at a glance. */
export default function ComponentPreview() {
  const [notify, setNotify] = useState(true);

  return (
    <div className="flex flex-col gap-6">
      <PreviewCard title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button rightIcon={<ArrowRight />}>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="danger-soft">Danger</Button>
        </div>
      </PreviewCard>

      <PreviewCard title="Form controls">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" leftIcon={<Mail />} placeholder="you@example.com" />
          <Select
            label="State"
            leftIcon={<MapPin />}
            placeholder="Choose a state"
            options={STATES}
          />
          <Input label="Phone number" defaultValue="0803" error="Enter a valid phone number" />
          <Input label="Full name" defaultValue="Amaka Eze" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Checkbox className="text-ink">Remember me</Checkbox>
          <div className="flex items-center gap-3">
            <Switch checked={notify} onChange={setNotify} label="Email notifications" />
            <span className="text-control text-ink">Email notifications</span>
          </div>
        </div>
      </PreviewCard>

      <PreviewCard title="Status and alerts">
        <div className="flex flex-wrap gap-2">
          <StatusPill>Quote pending</StatusPill>
          <StatusPill tone="success">Booked</StatusPill>
          <StatusPill tone="warning">Awaiting payment</StatusPill>
          <StatusPill tone="danger">Declined</StatusPill>
          <StatusPill tone="neutral">Draft</StatusPill>
        </div>
        <div className="flex flex-wrap gap-3">
          <IconBadge icon={<ShieldCheck />} />
          <IconBadge icon={<Wallet />} tone="success" />
          <IconBadge icon={<Star />} tone="warning" />
          <IconBadge icon={<Wrench />} tone="danger" round />
        </div>
        <Alert variant="info" title="Preview only">
          This page shows the shared components until the landing page is built.
        </Alert>
      </PreviewCard>
    </div>
  );
}
