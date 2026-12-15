import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

/** "Home › Post a project": <Breadcrumbs items={[{ label: 'Home', to: ROUTES.dashboard }, { label: 'Post a project' }]} /> */
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-control">
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 && <ChevronRight className="size-4 text-muted" aria-hidden="true" />}
            <li>
              {item.to ? (
                <Link to={item.to} className="font-medium text-primary hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={index === items.length - 1 ? 'page' : undefined}
                  className="text-muted"
                >
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
