import { CircleAlert } from 'lucide-react';
import { generatePath } from 'react-router';
import { Alert, Button, Card, DetailList, StatusPill } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency, shortId } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import ReportGate from './ReportGate';

function ReportSent({ report }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl sm:text-h1">Report sent to AskMico</h1>
          <StatusPill tone="primary">Case {shortId(report.id)}</StatusPill>
        </div>
        <p className="text-lead text-muted">
          Our team reviews it and contacts you within 24 hours.
        </p>
      </div>
      <Card rounded="lg" className="flex flex-col gap-2 p-4">
        <span className="text-overline text-muted uppercase">Your report</span>
        <DetailList
          items={[
            { label: 'Case', value: report.id, strong: true },
            { label: 'Sent to', value: 'AskMico Admin team' },
            { label: 'Provider can see it', value: 'No' },
            {
              label: 'Your money',
              value: (
                <span className="text-success">
                  {formatCurrency(report.job.amount)} safe in escrow
                </span>
              ),
              strong: true,
            },
          ]}
        />
      </Card>
      <Alert variant="warning" icon={<CircleAlert />} tinted>
        Please do not pay anything outside the app.
      </Alert>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button to={jobUrl(report.job.id)} variant="secondary">
          Back to my job
        </Button>
        <Button to={generatePath(ROUTES.report, { id: report.id })}>View case</Button>
      </div>
    </div>
  );
}

/** The report is with AskMico; the provider can't see it. */
export default function ReportSentPage() {
  return <ReportGate>{(report) => <ReportSent report={report} />}</ReportGate>;
}
