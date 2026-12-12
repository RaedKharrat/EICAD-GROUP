import { useEffect, useState } from 'react';

/** Tiny hash router: #/projects/123 → ['projects', '123']. */
function parse(): string[] {
  return window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(path: string) {
  const next = `#/${path.replace(/^\//, '')}`;
  if (window.location.hash !== next) window.location.hash = next;
}

export const href = (path: string) => `#/${path.replace(/^\//, '')}`;
