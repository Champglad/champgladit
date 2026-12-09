import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

const allowedTypes = new Set([
  "news_tip",
  "market_update",
  "event",
  "deal",
  "job",
  "opportunity",
  "community_notice",
]);

type SubmissionBody = {
  submissionType?: unknown;
  title?: unknown;
  description?: unknown;
  category?: unknown;
  sourceUrl?: unknown;
  eventStartsAt?: unknown;
  eventEndsAt?: unknown;
  venueName?: unknown;
  venueAddress?: unknown;
  businessOrOrganization?: unknown;
  submitterName?: unknown;
  submitterEmail?: unknown;
  submitterPhone?: unknown;
  website?: unknown;
  startedAt?: unknown;
};

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function validOptionalUrl(value: string) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validEmail(value: string) {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || "0");

    if (contentLength > 20_000) {
      return NextResponse.json(
        { error: "Your submission is too large." },
        { status: 413 }
      );
    }

    const body = (await request.json()) as SubmissionBody;

    // Quietly accept honeypot submissions without saving them.
    if (cleanText(body.website, 200)) {
      return NextResponse.json({
        message: "Your submission has been received for review.",
      });
    }

    const startedAt = Number(body.startedAt);

    if (
      !Number.isFinite(startedAt) ||
      Date.now() - startedAt < 2500 ||
      Date.now() - startedAt > 2 * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        { error: "Please review the form and try submitting again." },
        { status: 400 }
      );
    }

    const submissionType = cleanText(body.submissionType, 40);
    const title = cleanText(body.title, 180);
    const description = cleanText(body.description, 10_000);
    const category = cleanText(body.category, 80) || null;
    const sourceUrl = cleanText(body.sourceUrl, 2048) || null;
    const submitterName = cleanText(body.submitterName, 120);
    const submitterEmail =
      cleanText(body.submitterEmail, 254).toLowerCase() || null;
    const submitterPhone = cleanText(body.submitterPhone, 40) || null;
    const businessOrOrganization =
      cleanText(body.businessOrOrganization, 180) || null;
    const venueName = cleanText(body.venueName, 180) || null;
    const venueAddress = cleanText(body.venueAddress, 300) || null;
    const eventStartsAtRaw = cleanText(body.eventStartsAt, 40);
    const eventEndsAtRaw = cleanText(body.eventEndsAt, 40);

    if (!allowedTypes.has(submissionType)) {
      return NextResponse.json(
        { error: "Choose a valid submission type." },
        { status: 400 }
      );
    }

    if (
      title.length < 5 ||
      description.length < 20 ||
      submitterName.length < 2
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete the required fields. Titles need at least 5 characters and descriptions at least 20.",
        },
        { status: 400 }
      );
    }

    if (!validEmail(submitterEmail ?? "")) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!validOptionalUrl(sourceUrl ?? "")) {
      return NextResponse.json(
        {
          error: "The source link must be a valid HTTP or HTTPS URL.",
        },
        { status: 400 }
      );
    }

    let eventStartsAt: string | null = null;
    let eventEndsAt: string | null = null;

    if (submissionType === "event") {
      if (!eventStartsAtRaw) {
        return NextResponse.json(
          { error: "An event start date and time are required." },
          { status: 400 }
        );
      }

      const start = new Date(eventStartsAtRaw);
      const end = eventEndsAtRaw ? new Date(eventEndsAtRaw) : null;

      if (
        Number.isNaN(start.getTime()) ||
        (end && Number.isNaN(end.getTime()))
      ) {
        return NextResponse.json(
          { error: "Enter valid event dates." },
          { status: 400 }
        );
      }

      if (end && end < start) {
        return NextResponse.json(
          { error: "The event end must be after its start." },
          { status: 400 }
        );
      }

      eventStartsAt = start.toISOString();
      eventEndsAt = end?.toISOString() ?? null;
    }

    const supabase = await createClient();

    const { error } = await supabase.from("hub_submissions").insert({
      submission_type: submissionType,
      title,
      description,
      category,
      source_url: sourceUrl,
      event_starts_at: eventStartsAt,
      event_ends_at: eventEndsAt,
      venue_name: venueName,
      venue_address: venueAddress,
      business_or_organization: businessOrOrganization,
      submitter_name: submitterName,
      submitter_email: submitterEmail,
      submitter_phone: submitterPhone,
      status: "pending_review",
      submitted_by: null,
    });

    if (error) {
      console.error("Hub submission insert failed:", error.message);

      return NextResponse.json(
        {
          error:
            "We could not save your submission. Please try again later.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message:
          "Thank you. Your submission has been received and is awaiting review.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Hub submission API error:", error);

    return NextResponse.json(
      {
        error:
          "Invalid request. Please check your information and try again.",
      },
      { status: 400 }
    );
  }
}
