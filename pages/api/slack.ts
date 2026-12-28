import type { NextApiRequest, NextApiResponse } from "next";

export default async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let body: Record<string, any>;
  try {
    body = JSON.parse(req.body);
  } catch {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  const blocks = [
    {
      type: "section",
      text: {
        type: "plain_text",
        text: `${body.name} recommended ${body.recommendation}. Thanks, ${
          ["bub", "pal", "friend", "really"][Math.floor(Math.random() * 4)]
        }!`,
      },
    },
  ];

  if (body.message) {
    blocks.push({
      type: "section",
      text: {
        type: "plain_text",
        text: `They said, \"${body.message}\"`,
      },
    });
  }

  // This message is then the only record of the submission.
  if (body.saved === false) {
    blocks.push({
      type: "section",
      text: {
        type: "plain_text",
        text: `Not confirmed saved to Airtable. Add by hand if missing: ${body.recommendation} (${body.year} ${body.medium}).`,
      },
    });
  }

  try {
    const response = await fetch(
      `https://hooks.slack.com/services/T0259ER7T/B01HV93RB5Z/${process.env.NEXT_PUBLIC_SLACK_TOKEN}`,
      {
        method: "POST",
        body: JSON.stringify({
          text: `${body.name} recommended ${body.recommendation}`,
          blocks,
        }),
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!response.ok) throw new Error(`Slack responded ${response.status}`);
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Could not notify Slack" });
    return;
  }

  res.status(200).end();
};
