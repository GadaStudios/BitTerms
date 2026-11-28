import { NextResponse } from "next/server";
import { after } from "next/server";

import { client } from "@/sanity/lib/client";
import { writeClient } from "@/sanity/lib/write-client";
import { rateLimit } from "@/lib/rate-limit";
import { searchEventSchema } from "@/lib/validators";
import { QUERY_SEARCH_TARGETS } from "@/sanity/lib/queries";

/** Best-effort IP extraction. */function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterMs: limit.retryAfterMs },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = searchEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const { term, slug } = parsed.data;
  if (!term) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  // Single read resolving both counters we may touch.
  const targets = await client.fetch(QUERY_SEARCH_TARGETS, {
    term,
    slug: slug || null,
  });

  const now = new Date().toISOString();

  // Fire-and-forget write so the response returns immediately.
  after(() => {
    const trx = writeClient.transaction();

    if (targets.searchTerm?._id) {
      trx.patch(targets.searchTerm._id, {
        inc: { searchCount: 1 },
        set: { lastSearched: now },
      });
    } else {
      trx.createIfNotExists({
        _id: `searchTerm-${slug}`,
        _type: "searchTerm",
        term,
        slug: slug || undefined,
        searchCount: 1,
        lastSearched: now,
      });
    }

    if (targets.term?._id) {
      trx.patch(targets.term._id, {
        setIfMissing: { searchPopularity: 0 },
        inc: { searchPopularity: 1 },
      });
    }

    void trx.commit().catch(() => {
      // Analytics are best-effort; never surface failures to the UI.
    });
  });

  return NextResponse.json({ success: true });
}
