import type { NextApiRequest, NextApiResponse } from "next";

import { listRecords, sendCached } from "../../libs/airtable";
import type { Recommendation } from "../../libs/types";

// Airtable calls count against a monthly quota, so serve from the edge for a
// day and revalidate in the background for up to a week after.
const CACHE = {
  cacheControl:
    "public, s-maxage=86400, stale-while-revalidate=604800, stale-if-error=604800",
  maxStaleMs: 7 * 24 * 60 * 60 * 1000,
};

export default async (_: NextApiRequest, res: NextApiResponse) =>
  sendCached(res, "recommendations", CACHE, async () => {
    const records = await listRecords("Recommendations", {
      filterByFormula: "NOT({Publish} = '')",
      view: "Grid view",
    });

    return records.reverse().map(
      ({ id, fields }): Recommendation => ({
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
      })
    );
  });
