import { useEffect, useState } from 'react';

export function navigate(to) {
  if (typeof window === 'undefined') return;
  const targetUrl = new URL(to, window.location.origin);
  if (targetUrl.pathname !== window.location.pathname || targetUrl.search !== window.location.search) {
    window.history.pushState({}, '', `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  if (targetUrl.hash) {
    const id = targetUrl.hash.slice(1);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useRoute() {
  const [locationState, setLocationState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
  }));

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return locationState;
}
