import { Link } from 'react-router';
import { ROUTES } from '@/routes/paths';

const linkClass = 'font-medium text-primary hover:underline';

export default function AuthFooter() {
  return (
    <footer className="text-center text-footer text-muted">
      © 2026 AskMico Technologies Ltd.
      <span aria-hidden="true" className="mx-1.5">
        ·
      </span>
      <Link to={ROUTES.privacy} className={linkClass}>
        Privacy
      </Link>
      <span aria-hidden="true" className="mx-1.5">
        ·
      </span>
      <Link to={ROUTES.terms} className={linkClass}>
        Terms
      </Link>
    </footer>
  );
}
