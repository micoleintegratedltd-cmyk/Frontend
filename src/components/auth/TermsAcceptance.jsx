import { Check, ChevronRight, FileText, Flag, ShieldCheck, Wallet } from 'lucide-react';
import { Link } from 'react-router';
import { Alert, Checkbox } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatClock } from '@/utils/format';
import { AGREEMENTS } from './agreements';

const DOCUMENTS = [
  {
    id: 'terms',
    title: 'Terms of service',
    description: 'How bookings, quotes and cancellations work',
    icon: <FileText />,
    to: ROUTES.terms,
  },
  {
    id: 'privacy',
    title: 'Privacy policy',
    description: 'What we collect, why, and how to control it',
    icon: <ShieldCheck />,
    to: ROUTES.privacy,
  },
  {
    id: 'escrow',
    title: 'Escrow & payments policy',
    description: 'When funds are held, released or refunded',
    icon: <Wallet />,
    to: ROUTES.terms,
  },
  {
    id: 'community',
    title: 'Community & dispute guidelines',
    description: 'Respectful conduct and how disputes are handled',
    icon: <Flag />,
    to: ROUTES.terms,
  },
];

function DocumentRow({ document, openedAt, onOpen }) {
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary *:size-5">
          {document.icon}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{document.title}</p>
          <p className="text-sm text-muted">{document.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-4 pl-15 sm:pl-0">
        {openedAt && (
          <span className="flex items-center gap-1 text-sm text-success">
            <Check className="size-4" aria-hidden="true" />
            Opened today, {formatClock(new Date(openedAt))}
          </span>
        )}
        <Link
          to={document.to}
          target="_blank"
          rel="noreferrer"
          onClick={onOpen}
          className="inline-flex items-center gap-2 text-base font-semibold text-primary hover:underline"
        >
          {openedAt ? 'Open again' : 'Open'}
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export default function TermsAcceptance({ opened, onOpen, checks, onCheck, error }) {
  return (
    <>
      <ul className="divide-y divide-border rounded-xl border border-border bg-white px-6 py-2">
        {DOCUMENTS.map((document) => (
          <DocumentRow
            key={document.id}
            document={document}
            openedAt={opened[document.id]}
            onOpen={() => onOpen(document.id)}
          />
        ))}
      </ul>

      <Alert variant="info" title="Your acceptance is recorded">
        We save the version of each document, when you opened it and when you accepted, so there is
        a clear record if it is ever needed.
      </Alert>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-white p-6">
        {AGREEMENTS.map((agreement) => (
          <Checkbox
            key={agreement.name}
            checked={Boolean(checks[agreement.name])}
            onChange={(event) => onCheck(agreement.name, event.target.checked)}
            error={Boolean(error && agreement.required && !checks[agreement.name])}
            className="text-ink"
          >
            {agreement.label}
          </Checkbox>
        ))}
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>
    </>
  );
}
