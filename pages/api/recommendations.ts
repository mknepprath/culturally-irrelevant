import type { NextApiRequest, NextApiResponse } from "next";

import type { Recommendation } from "../../libs/types";

const URL = "https://api.airtable.com/v0/app0uIxz4txpmmuCI/Recommendations";

// Not the Airtable SDK: it retries 429s forever (which hangs the function once
// the monthly quota is spent) and hides which limit was hit.
export default async (req: NextApiRequest, res: NextApiResponse) => {
  const posts: Recommendation[] = [];
  // One deadline for all pages, inside the function timeout.
  const signal = AbortSignal.timeout(8000);
  let offset: string | undefined;

  try {
    do {
      const params = new URLSearchParams({
        filterByFormula: "NOT({Publish} = '')",
        view: "Grid view",
      });
      if (offset) params.set("offset", offset);

      const response = await fetch(`${URL}?${params}`, {
        headers: {
          Authorization: `Bearer ${process.env.AIRTABLE_ACCESS_TOKEN}`,
        },
        signal,
      });
      const body = await response.json();

      if (!response.ok) {
        console.error("Airtable error", response.status, body);
        res.setHeader("Cache-Control", "no-store");
        res.status(response.status).json(body);
        return;
      }

      for (const { id, fields } of body.records) {
        posts.unshift({
          id,
          clip: fields.Clip?.[0],
          episode: fields.Episode,
          medium: fields.Medium,
          message: fields.Message,
          name: fields.Name,
          isOfficial: fields.Official,
          recommendation: fields.Recommendation,
          url: fields.URL,
          winner: fields.Winner,
          year: fields.Year,
        });
      }

      offset = body.offset;
    } while (offset);
  } catch (error) {
    console.error(error);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "Could not reach Airtable" });
    return;
  }

  // Airtable calls count against a monthly quota, so serve from the edge for a
  // day and revalidate in the background for up to a week after.
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=86400, stale-while-revalidate=604800"
  );
  res.status(200).json(posts);
};
