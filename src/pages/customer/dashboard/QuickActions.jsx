import { ArrowRight, Lock, Mic, Plus, Search } from 'lucide-react';
import { Link } from 'react-router';
import { ROUTES } from '@/routes/paths';

const cardClass =
  'group flex items-center gap-4 rounded-xl p-6 text-left transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** "Post a project" and "Search for a service" cards, plus the voice prompt. */
export default function QuickActions({ setupComplete, onStartProject }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onStartProject()}
          className={`${cardClass} relative cursor-pointer bg-linear-90 from-navy to-primary text-white`}
        >
          <span className="flex size-13.5 shrink-0 items-center justify-center rounded-md bg-white/15">
            <Plus className="size-6" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            {!setupComplete && (
              <span className="flex items-center gap-1.5 self-start rounded-full bg-white/15 px-3 py-1 text-sm font-medium sm:absolute sm:top-3 sm:right-5">
                <Lock className="size-3.5" aria-hidden="true" />
                Finish setup first
              </span>
            )}
            <span className="text-2xl font-bold tracking-tight">Post a project</span>
            <span className="text-control text-white/85">
              Describe the job once and matched providers accept and book a site visit.
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </button>

        <Link to={ROUTES.discover} className={`${cardClass} border border-border bg-white`}>
          <span className="flex size-13.5 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Search className="size-6" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-2xl font-bold tracking-tight text-ink">Search for a service</span>
            <span className="text-control">Browse categories and providers near you.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      </div>

      <button
        type="button"
        onClick={() => onStartProject('voice')}
        className="flex cursor-pointer items-center gap-3 rounded-lg bg-primary-soft/70 px-3.5 py-3 text-left transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <Mic className="size-4.5" aria-hidden="true" />
        </span>
        <span className="flex flex-col">
          <span className="font-bold text-primary">Or just say what you need</span>
          <span className="text-sm">
            “I need someone to fix a leaking kitchen sink this Saturday”
          </span>
        </span>
      </button>
    </div>
  );
}
