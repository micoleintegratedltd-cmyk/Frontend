import { useNavigate } from 'react-router';

// React Router stores the in-app history position in history.state.idx.
const hasInAppHistory = () => window.history.state?.idx > 0;

export function useBackLink(fallback) {
  const navigate = useNavigate();

  return {
    to: fallback,
    onClick: (event) => {
      if (hasInAppHistory()) {
        event.preventDefault();
        navigate(-1);
      }
    },
    goBack: () => (hasInAppHistory() ? navigate(-1) : navigate(fallback)),
  };
}
