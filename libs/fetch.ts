import fetch from "isomorphic-unfetch";

function fetcher(url: string) {
  // A timeout so a stalled request ends in the error state, not a spinner.
  return fetch(url, { signal: AbortSignal.timeout(15000) }).then((response) => {
    // Rejecting keeps error bodies out of SWR's `data`.
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  });
}

export default fetcher;
