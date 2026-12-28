// Server only. Plain fetch, not the Airtable SDK: the SDK retries 429s forever,
// which hangs the function once the monthly quota is spent.
import type { NextApiResponse } from "next";

const BASE_ID = "app0uIxz4txpmmuCI";

// Inside the 10s function timeout, shared by all pages of one read.
const DEADLINE_MS = 8000;

// Short of the monthly reset so a plan upgrade is picked up without a deploy.
const QUOTA_BLOCK_MS = 60 * 60 * 1000;
// Airtable's documented wait after a per-second rate limit.
const RATE_BLOCK_MS = 30 * 1000;

export class AirtableError extends Error {
  constructor(
    /** Status this app responds with, not the one Airtable sent. */
    public status: 502 | 503 | 504,
    public code: "quota_exceeded" | "rate_limited" | "timeout" | "upstream_error",
    public retryAfter?: number
  ) {
    super(code);
  }
}

export interface AirtableRecord {
  id: string;
  fields: Record<string, any>;
}

let blocked: { error: AirtableError; until: number } | null = null;
const lastGood = new Map<string, { data: unknown; at: number }>();

export function resetAirtableState() {
  blocked = null;
  lastGood.clear();
}

const secondsUntilNextMonth = () => {
  const now = new Date();
  const reset = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  return Math.ceil((reset - now.getTime()) / 1000);
};

async function request(path: string, init: RequestInit): Promise<any> {
  // Overridable so tests never reach Airtable.
  const api = process.env.AIRTABLE_API_URL || "https://api.airtable.com";
  let response: Response;
  let body: any;

  try {
    response = await fetch(`${api}/v0/${BASE_ID}/${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${process.env.AIRTABLE_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
    // A 429 is meaningful even when its body isn't JSON.
    body = await response.json().catch(() => null);
  } catch (error) {
    console.error("Airtable request failed", error);
    throw error?.name === "TimeoutError"
      ? new AirtableError(504, "timeout")
      : new AirtableError(502, "upstream_error");
  }

  if (response.status === 429) {
    console.error("Airtable 429", JSON.stringify(body));
    const quota = JSON.stringify(body).includes("BILLING_LIMIT");
    const error = quota
      ? new AirtableError(503, "quota_exceeded", secondsUntilNextMonth())
      : new AirtableError(503, "rate_limited", RATE_BLOCK_MS / 1000);
    blocked = {
      error,
      until: Date.now() + (quota ? QUOTA_BLOCK_MS : RATE_BLOCK_MS),
    };
    throw error;
  }

  if (!response.ok || !body) {
    console.error("Airtable error", response.status, JSON.stringify(body));
    throw new AirtableError(502, "upstream_error");
  }

  return body;
}

export async function listRecords(
  table: string,
  query: Record<string, string>
): Promise<AirtableRecord[]> {
  if (blocked && Date.now() < blocked.until) throw blocked.error;

  const signal = AbortSignal.timeout(DEADLINE_MS);
  const records: AirtableRecord[] = [];
  let offset: string | undefined;

  do {
    const params = new URLSearchParams(query);
    if (offset) params.set("offset", offset);
    const body = await request(`${table}?${params}`, { signal });
    records.push(...body.records);
    offset = body.offset;
  } while (offset);

  return records;
}

// Always attempted, even while reads are blocked: a visitor's submission is
// worth one request in case the limit has lifted.
export async function createRecord(
  table: string,
  fields: Record<string, unknown>
): Promise<AirtableRecord[]> {
  const body = await request(table, {
    method: "POST",
    body: JSON.stringify({ records: [{ fields }] }),
    signal: AbortSignal.timeout(DEADLINE_MS),
  });
  return body.records;
}

export function sendError(res: NextApiResponse, error: unknown) {
  const known =
    error instanceof AirtableError
      ? error
      : new AirtableError(502, "upstream_error");
  if (known !== error) console.error(error);
  res.setHeader("Cache-Control", "no-store");
  if (known.retryAfter) res.setHeader("Retry-After", String(known.retryAfter));
  res.status(known.status).json({
    error: "Temporarily unavailable",
    code: known.code,
  });
}

/**
 * Responds with freshly loaded data, falling back to this instance's last good
 * copy (no older than `maxStaleMs`) when Airtable fails.
 */
export async function sendCached<T>(
  res: NextApiResponse,
  key: string,
  { cacheControl, maxStaleMs }: { cacheControl: string; maxStaleMs: number },
  load: () => Promise<T>
) {
  try {
    const data = await load();
    lastGood.set(key, { data, at: Date.now() });
    res.setHeader("Cache-Control", cacheControl);
    res.status(200).json(data);
  } catch (error) {
    const saved = lastGood.get(key);
    if (!saved || Date.now() - saved.at > maxStaleMs) {
      sendError(res, error);
      return;
    }
    res.setHeader("Cache-Control", "public, s-maxage=300");
    res.setHeader("X-Data-Stale", "true");
    res.status(200).json(saved.data);
  }
}
