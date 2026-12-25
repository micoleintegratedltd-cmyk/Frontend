const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

let loading = null;

function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        loading = null;
        reject(new Error('We couldn’t reach Google. Check your connection and try again.'));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

export async function requestGoogleIdToken(clientId) {
  if (!clientId) throw new Error('Google sign-in isn’t set up yet. Use your email instead.');
  await loadScript();
  return new Promise((resolve, reject) => {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: ({ credential }) => resolve(credential),
      use_fedcm_for_prompt: true,
    });
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        reject(new Error('Google sign-in was closed. Try again, or use your email.'));
      }
    });
  });
}
