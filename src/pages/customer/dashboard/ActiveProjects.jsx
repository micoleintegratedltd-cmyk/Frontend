import { ArrowRight } from 'lucide-react';
import { generatePath } from 'react-router';
import { Button, StatusPill, TextLink } from '@/components/ui';
import { PROJECT_STATUS } from '@/constants/projectStatus';
import { ROUTES } from '@/routes/paths';
import Panel from '@/components/dashboard/Panel';

function ProjectRow({ project }) {
  const status = PROJECT_STATUS[project.status];
  const action = project.quoteId
    ? { label: 'View quote', to: generatePath(ROUTES.quote, { id: project.quoteId }) }
    : { label: 'View providers', to: generatePath(ROUTES.project, { id: project.id }) };

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-5">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-ink">{project.title}</span>
        <span className="text-sm text-muted">
          {project.category} · {project.area}
        </span>
      </div>
      <span className="text-ink sm:w-20">
        {project.providerCount}
        <span className="sm:sr-only"> providers</span>
      </span>
      <div className="flex flex-wrap items-center justify-between gap-3 sm:contents">
        <span className="sm:w-44">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </span>
        <Button to={action.to} variant="secondary" size="sm" className="shrink-0">
          {action.label}
        </Button>
      </div>
    </li>
  );
}

/** Active projects table (stacks into rows on small screens). */
export default function ActiveProjects({ projects }) {
  return (
    <Panel
      title="Active projects"
      action={
        <TextLink to={ROUTES.myProjects} rightIcon={<ArrowRight />}>
          View all
        </TextLink>
      }
    >
      {projects.length === 0 ? (
        <p className="text-sm text-muted">No active projects yet.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <div
            aria-hidden="true"
            className="hidden gap-4 bg-surface px-6 py-3.5 text-label tracking-wider text-muted uppercase sm:flex"
          >
            <span className="flex-1">Project</span>
            <span className="w-20">Providers</span>
            <span className="w-44">Status</span>
            <span className="w-32" />
          </div>
          <ul className="divide-y divide-border">
            {projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}
