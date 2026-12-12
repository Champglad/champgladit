import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

const allowedTypes = new Set([
  "news_tip",
  "market_update",
  "event",
  "deal",
  "job",
  "opportunity",
  "community_notice",
]);

const allowedImages = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  uploadSessionId?: unknown;
};

type SessionFile = {
  storage_path: string;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  display_order: number;
};

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function normalizeMimeType(value: unknown) {
  if (typeof value !== "string") return "";

  return value
    .split(";")[0]
    .trim()
    .toLowerCase();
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

async function releaseUploadSession(
  admin: ReturnType<typeof createAdminClient>,
  sessionId: string
) {
  const { error } = await admin
    .from("hub_upload_sessions")
    .update({ used_at: null })
    .eq("id", sessionId);

  if (error) {
    console.error(
      "Could not release upload session:",
      error.message
    );
  }
}

async function deleteFailedSubmission(
  admin: ReturnType<typeof createAdminClient>,
  submissionId: string
) {
  const { error } = await admin
    .from("hub_submissions")
    .delete()
    .eq("id", submissionId);

  if (error) {
    console.error(
      "Could not roll back failed Hub submission:",
      error.message
    );
  }
}

export async function POST(request: Request) {
  let claimedSessionId: string | null = null;
  let createdSubmissionId: string | null = null;
  let admin: ReturnType<typeof createAdminClient> | null = null;

  try {
    const contentLength = Number(
      request.headers.get("content-length") || "0"
    );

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
        {
          error:
            "Please review the form and try submitting again.",
        },
        { status: 400 }
      );
    }

    const submissionType = cleanText(body.submissionType, 40);
    const title = cleanText(body.title, 180);

    // Description is optional.
    const description = cleanText(body.description, 10_000);

    const category = cleanText(body.category, 80) || null;
    const sourceUrl = cleanText(body.sourceUrl, 2048) || null;

    const submitterName = cleanText(body.submitterName, 120);

    const submitterEmail =
      cleanText(body.submitterEmail, 254).toLowerCase() || null;

    const submitterPhone =
      cleanText(body.submitterPhone, 40) || null;

    const businessOrOrganization =
      cleanText(body.businessOrOrganization, 180) || null;

    const venueName = cleanText(body.venueName, 180) || null;
    const venueAddress = cleanText(body.venueAddress, 300) || null;

    const eventStartsAtRaw = cleanText(body.eventStartsAt, 40);
    const eventEndsAtRaw = cleanText(body.eventEndsAt, 40);

    const uploadSessionId = cleanText(body.uploadSessionId, 36);

    if (!allowedTypes.has(submissionType)) {
      return NextResponse.json(
        { error: "Choose a valid submission type." },
        { status: 400 }
      );
    }

    // Title and submitter name remain required.
    // Description is no longer required.
    if (title.length < 5 || submitterName.length < 2) {
      return NextResponse.json(
        {
          error:
            "Please provide a title of at least 5 characters and your name.",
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
          error:
            "The source link must be a valid HTTP or HTTPS URL.",
        },
        { status: 400 }
      );
    }

    let eventStartsAt: string | null = null;
    let eventEndsAt: string | null = null;

    if (submissionType === "event") {
      if (!eventStartsAtRaw) {
        return NextResponse.json(
          {
            error: "An event start date and time are required.",
          },
          { status: 400 }
        );
      }

      const start = new Date(eventStartsAtRaw);
      const end = eventEndsAtRaw
        ? new Date(eventEndsAtRaw)
        : null;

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
          {
            error: "The event end must be after its start.",
          },
          { status: 400 }
        );
      }

      eventStartsAt = start.toISOString();
      eventEndsAt = end?.toISOString() ?? null;
    }

    // Verify the upload session and every registered storage object.
    let sessionFiles: SessionFile[] = [];

    if (uploadSessionId) {
      if (!UUID_REGEX.test(uploadSessionId)) {
        return NextResponse.json(
          { error: "The media upload session is invalid." },
          { status: 400 }
        );
      }

      admin = createAdminClient();

      const { data: session, error: sessionError } = await admin
        .from("hub_upload_sessions")
        .select("id, expires_at, used_at")
        .eq("id", uploadSessionId)
        .maybeSingle();

      if (sessionError || !session) {
        console.error(
          "Hub upload session lookup failed:",
          sessionError?.message
        );

        return NextResponse.json(
          {
            error:
              "Your media upload session could not be found. Please upload your files again.",
          },
          { status: 400 }
        );
      }

      if (session.used_at) {
        return NextResponse.json(
          {
            error:
              "This media upload session has already been used. Please upload your files again.",
          },
          { status: 409 }
        );
      }

      if (
        new Date(session.expires_at).getTime() <= Date.now()
      ) {
        return NextResponse.json(
          {
            error:
              "Your media upload session has expired. Please select your files again.",
          },
          { status: 400 }
        );
      }

      const { data: registeredFiles, error: filesError } =
        await admin
          .from("hub_upload_session_files")
          .select(
            "storage_path, media_type, mime_type, file_size, display_order"
          )
          .eq("session_id", uploadSessionId)
          .order("display_order", { ascending: true });

      if (
        filesError ||
        !registeredFiles ||
        registeredFiles.length === 0
      ) {
        console.error(
          "Hub registered files lookup failed:",
          filesError?.message
        );

        return NextResponse.json(
          {
            error:
              "No files were registered for this upload session.",
          },
          { status: 400 }
        );
      }

      sessionFiles = registeredFiles as SessionFile[];

      if (sessionFiles.length > 6) {
        return NextResponse.json(
          {
            error:
              "The upload session contains too many files.",
          },
          { status: 400 }
        );
      }

      let imageCount = 0;
      let videoCount = 0;

      for (const file of sessionFiles) {
        if (
          !file.storage_path.startsWith(
            `pending/${uploadSessionId}/`
          )
        ) {
          return NextResponse.json(
            {
              error:
                "An uploaded file has an invalid storage path.",
            },
            { status: 400 }
          );
        }

        const registeredSize = Number(file.file_size);
        const registeredMimeType = normalizeMimeType(
          file.mime_type
        );

        if (
          !Number.isSafeInteger(registeredSize) ||
          registeredSize <= 0
        ) {
          return NextResponse.json(
            {
              error:
                "An uploaded file has invalid size information.",
            },
            { status: 400 }
          );
        }

        if (
          file.media_type === "image" &&
          allowedImages.has(registeredMimeType)
        ) {
          imageCount++;

          if (
            imageCount > MAX_IMAGES ||
            registeredSize > MAX_IMAGE_SIZE
          ) {
            return NextResponse.json(
              {
                error:
                  "The upload session exceeds the image limits.",
              },
              { status: 400 }
            );
          }
        } else if (
          file.media_type === "video" &&
          registeredMimeType === "video/mp4"
        ) {
          videoCount++;

          if (
            videoCount > 1 ||
            registeredSize > MAX_VIDEO_SIZE
          ) {
            return NextResponse.json(
              {
                error:
                  "The upload session exceeds the video limits.",
              },
              { status: 400 }
            );
          }
        } else {
          return NextResponse.json(
            {
              error:
                "The upload session contains an unsupported file.",
            },
            { status: 400 }
          );
        }

        // Verify the actual uploaded object by downloading it.
        // Storage info() can return an empty metadata object for signed uploads.
        const { data: uploadedFile, error: downloadError } =
          await admin.storage
            .from("hub-submission-media")
            .download(file.storage_path);

        if (downloadError || !uploadedFile) {
          console.error("Hub media verification failed:", {
            path: file.storage_path,
            error: downloadError?.message,
          });

          return NextResponse.json(
            {
              error:
                "One or more media files could not be verified. Please select your files again.",
            },
            { status: 400 }
          );
        }

        const actualSize = uploadedFile.size;
        const actualMimeType = uploadedFile.type;

        if (
          actualSize !== Number(file.file_size) ||
          (actualMimeType && actualMimeType !== file.mime_type)
        ) {
          console.error("Hub media verification mismatch:", {
            path: file.storage_path,
            registeredSize: file.file_size,
            actualSize,
            registeredMimeType: file.mime_type,
            actualMimeType,
          });

          return NextResponse.json(
            {
              error:
                "An uploaded file does not match its registered information.",
            },
            { status: 400 }
          );
        }
      }

      // Claim the session to prevent reuse.
      const { data: claimedSession, error: claimError } =
        await admin
          .from("hub_upload_sessions")
          .update({
            used_at: new Date().toISOString(),
          })
          .eq("id", uploadSessionId)
          .is("used_at", null)
          .gt("expires_at", new Date().toISOString())
          .select("id")
          .maybeSingle();

      if (claimError || !claimedSession) {
        console.error(
          "Hub upload session claim failed:",
          claimError?.message
        );

        return NextResponse.json(
          {
            error:
              "These uploads have expired or have already been submitted. Please select your files again.",
          },
          { status: 409 }
        );
      }

      claimedSessionId = uploadSessionId;
    }

    // Save the submission.
    const supabase = await createClient();

    const { data: submission, error: submissionError } =
      await supabase
        .from("hub_submissions")
        .insert({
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
        })
        .select("id")
        .single();

    if (submissionError || !submission) {
      console.error(
        "Hub submission insert failed:",
        submissionError?.message
      );

      if (claimedSessionId && admin) {
        await releaseUploadSession(
          admin,
          claimedSessionId
        );

        claimedSessionId = null;
      }

      return NextResponse.json(
        {
          error:
            "We could not save your submission. Please try again later.",
        },
        { status: 500 }
      );
    }

    createdSubmissionId = submission.id;

    // Attach all verified files to the pending submission.
    if (sessionFiles.length > 0 && admin) {
      const mediaRows = sessionFiles.map((file) => ({
        submission_id: submission.id,
        media_type: file.media_type,
        storage_bucket: "hub-submission-media",
        storage_path: file.storage_path,
        mime_type: file.mime_type,
        file_size: file.file_size,
        display_order: file.display_order,
        status: "pending_review",
      }));

      const { error: mediaInsertError } = await admin
        .from("hub_submission_media")
        .insert(mediaRows);

      if (mediaInsertError) {
        console.error(
          "Hub submission media insert failed:",
          mediaInsertError.message
        );

        await deleteFailedSubmission(admin, submission.id);
        createdSubmissionId = null;

        if (claimedSessionId) {
          await releaseUploadSession(
            admin,
            claimedSessionId
          );

          claimedSessionId = null;
        }

        return NextResponse.json(
          {
            error:
              "Your submission could not be linked to its media. Please try again.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        message:
          "Thank you. Your submission and media have been received and are awaiting review.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Hub submission API error:", error);

    if (admin && createdSubmissionId) {
      await deleteFailedSubmission(
        admin,
        createdSubmissionId
      );
    }

    if (admin && claimedSessionId) {
      await releaseUploadSession(
        admin,
        claimedSessionId
      );
    }

    return NextResponse.json(
      {
        error:
          "Invalid request. Please check your information and try again.",
      },
      { status: 400 }
    );
  }
}