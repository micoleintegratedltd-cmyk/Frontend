import { MessageCircle } from 'lucide-react';
import { Alert, Breadcrumbs, Button, Card, StatusPill, Timeline } from '@/components/ui';
import { REPORT_STATUS } from '@/constants/disputeReasons';
import { ROUTES } from '@/routes/paths';
import { formatDayTime, formatTime, shortId } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import { SUPPORT_CHAT, messageUrl } from '@/utils/messageLinks';
import ReportGate from './ReportGate';

const isToday = (value) => new Date(value).toDateString() === new Date().toDateString();

function stepsOf(report) {
  const { shortName } = report.job.provider;
  const step = (title, at, current) => ({
    title,
    text: at ? formatDayTime(at) : current ? 'Now' : 'Next',
    status: at ? 'done' : current ? 'current' : 'todo',
  });
  return [
    step('Report sent', report.sentAt),
    step('AskMico reviewing', report.reviewingAt, report.status === 'sent'),
    step(`AskMico contacted ${shortName}`, report.contactedAt, report.status === 'reviewing'),
    {
      ...step('Decision', report.decidedAt),
      text: report.decidedAt && isToday(report.decidedAt) ? 'Today' : 'Within 24 hours',
    },
  ];
}

function Report({ report }) {
  const status = REPORT_STATUS[report.status];
  const { job } = report;
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[
          { label: 'My projects', to: ROUTES.myProjects },
          { label: `Case ${shortId(report.id)}` },
        ]}
      />
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl sm:text-h1">Case {shortId(report.id)} · Extra money request</h1>
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </div>
        <p className="text-lead text-muted">
          {job.service} · {job.provider.name}
        </p>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Card rounded="lg" className="flex flex-col gap-4 p-4">
            <span className="text-overline text-muted uppercase">Case progress</span>
            <Timeline steps={stepsOf(report)} divided />
          </Card>
          {report.reply ? (
            <Alert
              variant="success"
              icon={<MessageCircle />}
              title={`AskMico support · ${formatTime(report.decidedAt)}`}
            >
              {report.reply}
            </Alert>
          ) : (
            <Alert variant="info" title="AskMico is on it">
              We’re reviewing your report and will contact you within 24 hours. Please don’t pay
              anything outside the app.
            </Alert>
          )}
        </div>
        <aside className="flex flex-col gap-4 lg:w-95">
          <Button to={messageUrl(SUPPORT_CHAT)} fullWidth leftIcon={<MessageCircle />}>
            Message AskMico
          </Button>
          <Button to={jobUrl(job.id)} variant="secondary" fullWidth>
            Back to my job
          </Button>
        </aside>
      </div>
    </div>
  );
}

/** AskMico's progress on an extra-money report and its reply. */
export default function ReportPage() {
  return <ReportGate>{(report) => <Report report={report} />}</ReportGate>;
}
