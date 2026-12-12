import type { StatsOverview } from './types';

/* Data fetched by the loading screen, reused by the first page that needs it
   so it opens filled in. Only trusted for a few seconds; after that, pages fetch fresh. */
const FRESH_MS = 15_000;
let stats: { value: StatsOverview; at: number } | null = null;

export const primed = {
  setStats: (value: StatsOverview) => {
    stats = { value, at: Date.now() };
  },
  stats: (): StatsOverview | null => (stats && Date.now() - stats.at < FRESH_MS ? stats.value : null),
};
