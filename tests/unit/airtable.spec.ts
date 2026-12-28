// API routes with `fetch` replaced, so nothing here reaches Airtable or Slack.
import { expect, test } from "@playwright/test";

import { resetAirtableState } from "../../libs/airtable";
import clips from "../../pages/api/player-clips";
import create from "../../pages/api/recommendation";
import list from "../../pages/api/recommendations";
import slack from "../../pages/api/slack";

const QUOTA = { errors: [{ error: "PUBLIC_API_BILLING_LIMIT_EXCEEDED" }] };
const PAGE = { records: [{ id: "rec1", fields: { Name: "Ben", Clip: [{}] } }] };

const realFetch = globalThis.fetch;
const realNow = Date.now;
let calls: { url: string; init: RequestInit }[] = [];

function reply(...responses: [number, unknown][]) {
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const [status, body] = responses.length > 1 ? responses.shift() : responses[0];
    return new Response(JSON.stringify(body), { status });
  };
}

async function call(handler: any, method = "GET", body?: unknown) {
  const res = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: undefined as any,
    setHeader(name: string, value: string) {
      this.headers[name] = value;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(value: unknown) {
      this.body = value;
    },
    end() {},
  };
  await handler({ method, body: body && JSON.stringify(body) }, res);
  return res;
}

test.beforeEach(() => {
  resetAirtableState();
  calls = [];
});

test.afterEach(() => {
  globalThis.fetch = realFetch;
  Date.now = realNow;
});

for (const [name, handler] of [
  ["recommendations", list],
  ["player-clips", clips],
] as const) {
  test(`${name}: quota error is an uncached 503 after one call`, async () => {
    reply([429, QUOTA]);
    const res = await call(handler);

    expect(res.statusCode).toBe(503);
    expect(res.body.code).toBe("quota_exceeded");
    expect(res.headers["Cache-Control"]).toBe("no-store");
    expect(Number(res.headers["Retry-After"])).toBeGreaterThan(0);
    expect(calls).toHaveLength(1);

    expect((await call(handler)).statusCode).toBe(503);
    expect(calls).toHaveLength(1);
  });

  test(`${name}: serves the last good copy when the quota runs out`, async () => {
    reply([200, PAGE], [429, QUOTA]);
    const fresh = await call(handler);
    const stale = await call(handler);

    expect(stale.statusCode).toBe(200);
    expect(stale.body).toEqual(fresh.body);
    expect(stale.headers["X-Data-Stale"]).toBe("true");
  });
}

test("clips older than their URLs are not served", async () => {
  reply([200, PAGE], [429, QUOTA]);
  await call(clips);
  const later = realNow() + 2 * 60 * 60 * 1000;
  Date.now = () => later;

  expect((await call(clips)).statusCode).toBe(503);
});

test("a failed later page is an error, not a partial list", async () => {
  reply([200, { ...PAGE, offset: "next" }], [429, QUOTA]);

  expect((await call(list)).statusCode).toBe(503);
});

test("reads resume after the block expires", async () => {
  reply([429, QUOTA], [200, PAGE]);
  await call(list);
  const later = realNow() + 61 * 60 * 1000;
  Date.now = () => later;

  expect((await call(list)).statusCode).toBe(200);
});

test("other upstream failures are 502", async () => {
  reply([500, {}]);

  expect((await call(list)).statusCode).toBe(502);
});

test("a timeout is 504", async () => {
  globalThis.fetch = async () => {
    throw new DOMException("timed out", "TimeoutError");
  };

  expect((await call(list)).statusCode).toBe(504);
});

test("a write on an exhausted quota reports failure after one call", async () => {
  reply([429, QUOTA]);
  const res = await call(create, "POST", { recommendation: "Trollhunter" });

  expect(res.statusCode).toBe(503);
  expect(res.body.code).toBe("quota_exceeded");
  expect(res.headers["Cache-Control"]).toBe("no-store");
  expect(calls).toHaveLength(1);
});

test("write routes reject GET without calling out", async () => {
  reply([200, {}]);

  expect((await call(create)).statusCode).toBe(405);
  expect((await call(slack)).statusCode).toBe(405);
  expect(calls).toHaveLength(0);
});

test("Slack is told when a submission was not saved", async () => {
  reply([200, {}]);
  await call(slack, "POST", { recommendation: "Trollhunter", saved: false });

  expect(calls[0].init.body).toContain("Not confirmed saved to Airtable");
});
