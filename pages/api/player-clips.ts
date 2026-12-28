import type { NextApiRequest, NextApiResponse } from "next";

import { listRecords, sendCached } from "../../libs/airtable";
import type { Clip } from "../../libs/types";

// Airtable attachment URLs expire after about two hours, so clips can't be
// cached or served stale for longer than that.
const CACHE = {
  cacheControl: "public, s-maxage=3600, stale-while-revalidate=3600",
  maxStaleMs: 60 * 60 * 1000,
};

export default async (_: NextApiRequest, res: NextApiResponse) =>
  sendCached(res, "player-clips", CACHE, async () => {
    const records = await listRecords("Clips", {
      filterByFormula: "NOT({Clip} = '')",
      view: "Grid view",
    });

    return records.reverse().map(
      ({ id, fields }): Clip => ({
        id,
        clip: fields.Clip?.[0],
        episode: fields.Episode,
        name: fields.Name,
      })
    );
  });
