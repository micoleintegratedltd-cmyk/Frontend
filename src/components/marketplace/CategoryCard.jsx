import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { AppImage } from '@/components/ui';

export default function CategoryCard({ category, to }) {
  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-white transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <AppImage src={category.image} alt="" className="h-45 w-full" />
      <div className="flex items-center justify-between gap-3 px-4.5 py-3.5">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-lead font-bold text-ink">{category.name}</h3>
          <p className="text-sm text-muted">{category.providerCount}</p>
        </div>
        <ArrowRight
          className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
