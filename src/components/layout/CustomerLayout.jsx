import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import FinishSetupModal from '@/components/dashboard/FinishSetupModal';
import { APP_NAV } from '@/constants/appNav';
import { CustomerContext } from '@/context/customerContext';
import { useAppLive } from '@/hooks/useLive';
import { useUnreadCounts } from '@/hooks/useUnreadCounts';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { logout } from '@/services/authService';
import { getCustomerShell, getUnreadCounts } from '@/services/dashboardService';
import AppShell from './AppShell';

/** Customer app shell; pages read its data through useCustomer(). */
export default function CustomerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [setupPrompt, setSetupPrompt] = useState(null); // { mode } while the setup dialog is open
  const { data: shell, loading, error, reload: refreshShell } = useServiceData(getCustomerShell);
  useAppLive('client');
  const { counts, refreshCounts } = useUnreadCounts(getUnreadCounts, location.pathname);

  const openProjectForm = (mode) =>
    navigate(mode === 'voice' ? ROUTES.projectNewVoice : ROUTES.projectNew);

  // "Post a project" (sidebar, top bar, dashboard): asks to finish setup first.
  // `mode="voice"` starts on voice capture.
  const startProject = (mode) => {
    if (shell && !shell.setup.complete) setSetupPrompt({ mode });
    else openProjectForm(mode);
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <CustomerContext
      value={{
        shell,
        loading,
        error,
        startProject,
        refreshCounts,
        refreshShell,
        logout: handleLogout,
      }}
    >
      <AppShell
        nav={APP_NAV.customer}
        user={shell?.user}
        counts={counts}
        onAction={() => startProject()}
        onLogout={handleLogout}
      >
        <FinishSetupModal
          open={Boolean(setupPrompt)}
          steps={shell?.setup.steps}
          onClose={() => setSetupPrompt(null)}
          onContinue={() => {
            setSetupPrompt(null);
            openProjectForm(setupPrompt.mode);
          }}
        />
      </AppShell>
    </CustomerContext>
  );
}
