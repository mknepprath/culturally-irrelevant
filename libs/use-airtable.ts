import React from "react";
import useSWR from "swr";

import fetcher from "./fetch";
import type { Clip, Recommendation } from "./types";

// The server already caches and falls back, so asking again after a failure
// only repeats it.
const OPTIONS = {
  shouldRetryOnError: false,
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
};

const STORAGE_KEY = "recommendations";

/**
 * Recommendations, falling back to the copy this browser last loaded. `isSaved`
 * is true when showing that copy.
 */
export function useRecommendations() {
  const { data, error } = useSWR<Recommendation[]>(
    "/api/recommendations",
    fetcher,
    OPTIONS
  );
  const [saved, setSaved] = React.useState<Recommendation[]>();

  React.useEffect(() => {
    // Storage can be disabled or full; the fallback is optional.
    try {
      if (data) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      else if (error) {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        // Audio URLs expire, so a saved copy goes without them.
        if (stored?.length) {
          setSaved(stored.map(({ clip, ...rec }: Recommendation) => rec));
        }
      }
    } catch {}
  }, [data, error]);

  const recommendations = data ?? (error ? saved : undefined);

  return {
    recommendations,
    isSaved: !data && Boolean(recommendations),
    unavailable: Boolean(error) && !recommendations,
  };
}

export function useClips() {
  const { data, error } = useSWR<Clip[]>("/api/player-clips", fetcher, OPTIONS);

  return { clips: data, unavailable: Boolean(error) && !data };
}
