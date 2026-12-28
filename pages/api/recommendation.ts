import type { NextApiRequest, NextApiResponse } from "next";

import { createRecord, sendError } from "../../libs/airtable";

export default async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let body: Record<string, string>;
  try {
    body = JSON.parse(req.body);
  } catch {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  try {
    const records = await createRecord("Recommendations", {
      Medium: body.medium,
      Message: body.message,
      Name: body.name,
      Official: false,
      Recommendation: body.recommendation,
      Year: body.year,
    });
    res.status(200).json(records);
  } catch (error) {
    sendError(res, error);
  }
};
