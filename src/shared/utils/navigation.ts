export function navigateTo(path: string, replace = false): void {
  if (typeof window === 'undefined') return;

  const url = new URL(path, window.location.origin);
  const next = `${url.pathname}${url.search}${url.hash}`;

  if (replace) {
    window.history.replaceState(null, '', next);
  } else {
    window.history.pushState(null, '', next);
  }

  window.dispatchEvent(new PopStateEvent('popstate'));
}
