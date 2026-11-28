import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { sendTermSubmissionEmail } from "@/lib/email/term-submission";
import { rateLimit } from "@/lib/rate-limit";
import { slugify } from "@/lib/utils";
import {
  SUGGEST_ERROR_CODES,
  suggestSubmissionSchema,
} from "@/lib/validators";
import { client } from "@/sanity/lib/client";
import { writeClient } from "@/sanity/lib/write-client";

const MAX_UPLOAD_SIZE = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
];

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

function errorResponse(
  code: (typeof SUGGEST_ERROR_CODES)[number],
  status = 400,
) {
  return NextResponse.json({ success: false, code }, { status });
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limit = rateLimit(ip);
  if (!limit.allowed) {
    return errorResponse("rate_limited", 429);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("invalid_input");
  }

  const name = (formData.get("name") as string) || "";
  const definition = (formData.get("definition") as string) || "";
  const technicalDefinition =
    (formData.get("technicalDefinition") as string) || "";
  const author = (formData.get("author") as string) || "";
  const language = (formData.get("language") as string) || "en";
  const website = (formData.get("website") as string) || "";

  // Honeypot: bots fill hidden fields, humans never do.
  if (website) {
    return errorResponse("invalid_input");
  }

  const illustration = formData.get("illustration") as File | null;

  const parsed = suggestSubmissionSchema.safeParse({
    name,
    definition: definition || undefined,
    technicalDefinition,
    author: author || undefined,
    language,
    website,
  });
  if (!parsed.success) {
    return errorResponse("invalid_input");
  }

  const submission = parsed.data;
  const slug = slugify(submission.name);

  // Illustration upload (bounded by Vercel's ~4.5MB body limit; be stricter).
  let illustrationRef:
    | { _type: "image"; asset: { _type: "reference"; _ref: string } }
    | undefined;
  if (illustration) {
    if (!ALLOWED_IMAGE_TYPES.includes(illustration.type)) {
      return errorResponse("invalid_file_type");
    }
    if (illustration.size > MAX_UPLOAD_SIZE) {
      return errorResponse("file_too_large");
    }
    try {
      const buffer = Buffer.from(await illustration.arrayBuffer());
      const asset = await writeClient.assets.upload("image", buffer, {
        filename: illustration.name,
      });
      illustrationRef = {
        _type: "image",
        asset: { _type: "reference", _ref: asset._id },
      };
    } catch {
      return errorResponse("upload_failed");
    }
  }

  // Idempotency-ish guard: avoid duplicate exact submissions.
  const existing = await client.fetch(
    `*[_type == "term" && slug.current == $slug][0]{_id}`,
    { slug },
  );
  if (existing) {
    return errorResponse("duplicate");
  }

  // Create term in Sanity (awaiting approval).
  let result;
  try {
    result = await writeClient.create({
      _id: `term-${slug}-${submission.language}`,
      _type: "term",
      name: submission.name,
      slug: { _type: "slug", current: slug },
      author: submission.author ?? "",
      audio: undefined,
      approved: false,
      definition: submission.definition ?? "",
      technicalDefinition: submission.technicalDefinition,
      illustration: illustrationRef,
      language: submission.language,
    });
  } catch {
    return errorResponse("submit_failed", 500);
  }

  // Send email notification (non-fatal).
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bitterms.com";
    await sendTermSubmissionEmail(resend, {
      name: submission.name,
      definition: submission.definition ?? "",
      technicalDefinition: submission.technicalDefinition,
      author: submission.author ?? "",
      language: submission.language,
      studioUrl: `${siteUrl}/studio/structure/terminology;awaitingApproval;${result._id}`,
      illustration: Boolean(illustrationRef),
      receivedAt: `${new Date().toLocaleString("en-US")} (UTC${-new Date().getTimezoneOffset() / 60})`,
    }).catch((error) => {
      console.error("Error sending email:", error);
    });
  } else {
    console.warn("RESEND_API_KEY is not set. Skipping email notification.");
  }

  return NextResponse.json({
    success: true,
    id: result._id,
  });
}
