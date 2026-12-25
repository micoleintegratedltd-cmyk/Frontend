import { BriefcaseBusiness, CalendarDays, FileText, ShieldCheck } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import { formatCurrency, formatTime } from '@/utils/format';

const weekdayTime = (value) =>
  `${new Date(value).toLocaleDateString('en-GB', { weekday: 'short' })}, ${formatTime(value)}`;

/** Open projects, quotes, bookings and escrow totals. */
export default function StatCards({ stats }) {
  const { openProjects, quotes, bookings, escrow } = stats;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard
        icon={<BriefcaseBusiness />}
        label="Open projects"
        value={openProjects.count}
        note={`${openProjects.providersAccepted} providers accepted`}
      />
      <StatCard
        icon={<FileText />}
        label="Quotes received"
        value={quotes.count}
        note={`${quotes.expiringToday} expires today`}
      />
      <StatCard
        icon={<CalendarDays />}
        label="Upcoming bookings"
        value={bookings.count}
        note={bookings.next ? weekdayTime(bookings.next) : 'None booked'}
      />
      <StatCard
        icon={<ShieldCheck />}
        label="In escrow"
        value={formatCurrency(escrow.amount)}
        note="Released on completion"
      />
    </div>
  );
}
