import { ChevronRight, FileText, Flag, Inbox } from 'lucide-react';
import { generatePath, Link } from 'react-router';
import { AppImage, Button, StatusPill, TextLink } from '@/components/ui';
import { PROJECT_STATUS } from '@/constants/projectStatus';
import { ROUTES } from '@/routes/paths';
import { formatDay, formatCurrency, formatTime } from '@/utils/format';
import Panel from '@/components/dashboard/Panel';

const rowClass =
  'flex items-center gap-4 rounded-lg border border-border p-4 transition-colors hover:border-primary/40';

/** Next booked site visit. */
export function UpcomingBooking({ booking }) {
  if (!booking) return null;
  const status = PROJECT_STATUS[booking.status];

  return (
    <Panel
      title="Upcoming booking"
      action={<StatusPill tone={status.tone}>{status.label}</StatusPill>}
    >
      <div className="flex items-center gap-3">
        <AppImage
          src={booking.provider.avatar}
          alt=""
          className="size-11 shrink-0 rounded-full"
          imgClassName="object-cover"
        />
        <span className="flex flex-col">
          <span className="font-semibold text-ink">
            {booking.provider.name} · {booking.provider.trade}
          </span>
          <span className="text-sm text-muted">
            {formatDay(booking.startsAt)} · {formatTime(booking.startsAt)}
          </span>
        </span>
      </div>
      <Button
        to={generatePath(ROUTES.project, { id: booking.projectId })}
        variant="secondary"
        fullWidth
      >
        View project
      </Button>
    </Panel>
  );
}

const UPDATE_TYPES = {
  quote: {
    icon: <FileText />,
    to: (update) => generatePath(ROUTES.quote, { id: update.quoteId }),
    detail: (update) => `${formatCurrency(update.amount)} · ${update.duration}`,
  },
  'visit-requests': {
    icon: <Inbox />,
    to: (update) => generatePath(ROUTES.project, { id: update.projectId }),
    detail: () => null,
  },
};

/** Latest updates (new quotes, visit requests…). */
export function LatestUpdates({ updates }) {
  return (
    <Panel title="Latest updates">
      <ul className="flex flex-col gap-3">
        {updates.map((update) => {
          const type = UPDATE_TYPES[update.type];
          const detail = type.detail(update);
          return (
            <li key={update.id}>
              <Link to={type.to(update)} className={rowClass}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary *:size-5">
                  {type.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-control font-semibold text-ink">
                    {update.title}
                  </span>
                  {detail && <span className="text-sm text-muted">{detail}</span>}
                </span>
                <span className="text-sm text-muted">{update.ago}</span>
                <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** Open disputes. */
export function Disputes({ disputes }) {
  return (
    <Panel
      title="Disputes"
      action={
        <TextLink to={ROUTES.disputeNew} leftIcon={<Flag />}>
          Raise a dispute
        </TextLink>
      }
    >
      {disputes.length > 0 && (
        <ul className="flex flex-col gap-3">
          {disputes.map((dispute) => (
            <li key={dispute.id}>
              <Link to={generatePath(ROUTES.dispute, { id: dispute.id })} className={rowClass}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-warning-soft text-warning">
                  <Flag className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold text-ink">{dispute.title}</span>
                  <span className="text-sm text-muted">
                    {dispute.provider} · {dispute.summary}
                  </span>
                </span>
                <span className="text-sm text-muted">Track</span>
                <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted">
        Every dispute is tied to a project. You can track its status here or inside the project.
      </p>
    </Panel>
  );
}
