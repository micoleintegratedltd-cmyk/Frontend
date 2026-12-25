import { Navigate, Outlet, useLocation } from 'react-router';
import { roleHome } from '@/constants/roles';
import { ROUTES } from '@/routes/paths';
import { getRole, getToken } from '@/utils/tokenStorage';

/** Signed out → /login (then back here); other roles go to their own app. */
export default function RequireRole({ roles }) {
  const location = useLocation();

  if (!getToken()) return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  const role = getRole();
  if (!roles.includes(role)) return <Navigate to={roleHome(role)} replace />;
  return <Outlet />;
}
