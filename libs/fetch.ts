import fetch from "isomorphic-unfetch";

function fetcher(...args: Parameters<typeof fetch>) {
  return fetch(...args).then((response) => {
    // Rejecting keeps error bodies out of SWR's `data`.
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  });
}

export default fetcher;
