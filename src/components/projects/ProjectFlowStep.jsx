import { Breadcrumbs, StepsBar } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

const PROJECT_STEPS = ['Project details', 'Requirements & media', 'Review & publish'];

export default function ProjectFlowStep({ step, title, intro, aside, children }) {
  return (
    <div className="flex flex-col">
      <Breadcrumbs items={[{ label: 'Home', to: ROUTES.dashboard }, { label: 'Post a project' }]} />
      <div className="mt-6 sm:mt-8">
        <StepsBar steps={PROJECT_STEPS} current={step} />
      </div>
      <div className="mt-8 flex flex-col gap-2.5 sm:mt-15">
        <h1 className="text-3xl">{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
      <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">{children}</div>
        {aside && <aside className="flex flex-col gap-4 lg:w-95">{aside}</aside>}
      </div>
    </div>
  );
}
