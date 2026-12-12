
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_REQUEST_SIZE = 20_000;

const allowedImages = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

const allowedVideo = new Map([
  ["video/mp4", "mp4"],
]);

type RequestedFile = {
  name?: unknown;
  type?: unknown;
  size?: unknown;
};

type UploadSessionBody = {
  files?: unknown;
  website?: unknown;
  startedAt?: unknown;
};

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function POST(request: Request) {
  let sessionId: string | null = null;

  try {
    const contentLength = Number(
      request.headers.get("content-length") || "0"
    );

    if (contentLength > MAX_REQUEST_SIZE) {
      return NextResponse.json(
        { error: "The upload request is too large." },
        { status: 413 }
      );
    }

    const body = (await request.json()) as UploadSessionBody;

    // Quietly accept honeypot submissions without creating an upload session.
    if (cleanText(body.website, 200)) {
      return NextResponse.json({
        ignored: true,
        files: [],
      });
    }

    const startedAt = Number(body.startedAt);

    if (
      !Number.isFinite(startedAt) ||
      Date.now() - startedAt < 2500 ||
      Date.now() - startedAt > 2 * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        { error: "Please review the form and try again." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(body.files) ||
      body.files.length < 1 ||
      body.files.length > 6
    ) {
      return NextResponse.json(
        { error: "Select between 1 and 6 media files." },
        { status: 400 }
      );
    }

    const requestedFiles = body.files as RequestedFile[];

    let imageCount = 0;
    let videoCount = 0;

    const validatedFiles = [];

    for (let index = 0; index < requestedFiles.length; index++) {
      const file = requestedFiles[index];

      if (!file || typeof file !== "object") {
        return NextResponse.json(
          { error: "One or more selected files are invalid." },
          { status: 400 }
        );
      }

      const mimeType = cleanText(file.type, 100);
      const fileSize = Number(file.size);

      if (!Number.isSafeInteger(fileSize) || fileSize <= 0) {
        return NextResponse.json(
          { error: "One or more files have an invalid size." },
          { status: 400 }
        );
      }

      if (allowedImages.has(mimeType)) {
        imageCount++;

        if (imageCount > MAX_IMAGES || fileSize > MAX_IMAGE_SIZE) {
          return NextResponse.json(
            {
              error:
                "You can upload up to 5 images, with each image limited to 5 MB.",
            },
            { status: 400 }
          );
        }

        validatedFiles.push({
          mediaType: "image" as const,
          mimeType,
          fileSize,
          extension: allowedImages.get(mimeType)!,
          displayOrder: index,
        });

        continue;
      }

      if (allowedVideo.has(mimeType)) {
        videoCount++;

        if (videoCount > 1 || fileSize > MAX_VIDEO_SIZE) {
          return NextResponse.json(
            {
              error:
                "You can upload only one MP4 video, with a maximum size of 50 MB.",
            },
            { status: 400 }
          );
        }

        validatedFiles.push({
          mediaType: "video" as const,
          mimeType,
          fileSize,
          extension: allowedVideo.get(mimeType)!,
          displayOrder: index,
        });

        continue;
      }

      return NextResponse.json(
        {
          error:
            "Unsupported file type. Use JPG, PNG, WebP images or an MP4 video.",
        },
        { status: 400 }
      );
    }

    if (imageCount === 0 && videoCount === 0) {
      return NextResponse.json(
        { error: "Select at least one supported media file." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: session, error: sessionError } = await admin
      .from("hub_upload_sessions")
      .insert({})
      .select("id, expires_at")
      .single();

    if (sessionError || !session) {
      console.error(
        "Hub upload session creation failed:",
        sessionError?.message
      );

      return NextResponse.json(
        { error: "We could not prepare your uploads. Please try again." },
        { status: 500 }
      );
    }

    sessionId = session.id;

    const filesToInsert = validatedFiles.map((file) => ({
      session_id: session.id,
      storage_path: `pending/${session.id}/${crypto.randomUUID()}.${file.extension}`,
      media_type: file.mediaType,
      mime_type: file.mimeType,
      file_size: file.fileSize,
      display_order: file.displayOrder,
    }));

    const { error: filesInsertError } = await admin
      .from("hub_upload_session_files")
      .insert(filesToInsert);

    if (filesInsertError) {
      console.error(
        "Hub upload session file registration failed:",
        filesInsertError.message
      );

      await admin
        .from("hub_upload_sessions")
        .delete()
        .eq("id", session.id);

      return NextResponse.json(
        { error: "We could not prepare your files. Please try again." },
        { status: 500 }
      );
    }

    const uploadInstructions = [];

    for (const file of filesToInsert) {
      const { data, error } = await admin.storage
        .from("hub-submission-media")
        .createSignedUploadUrl(file.storage_path, {
          upsert: false,
        });

      if (error || !data) {
        console.error(
          "Hub signed upload URL creation failed:",
          error?.message
        );

        await admin
          .from("hub_upload_sessions")
          .delete()
          .eq("id", session.id);

        return NextResponse.json(
          { error: "We could not prepare your uploads. Please try again." },
          { status: 500 }
        );
      }

      uploadInstructions.push({
        path: file.storage_path,
        token: data.token,
        signedUrl: data.signedUrl,
        mediaType: file.media_type,
        mimeType: file.mime_type,
        fileSize: file.file_size,
        displayOrder: file.display_order,
      });
    }

    return NextResponse.json(
      {
        sessionId: session.id,
        expiresAt: session.expires_at,
        files: uploadInstructions,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Hub upload session API error:", error);

    if (sessionId) {
      try {
        const admin = createAdminClient();

        await admin
          .from("hub_upload_sessions")
          .delete()
          .eq("id", sessionId);
      } catch (cleanupError) {
        console.error("Upload session cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json(
      { error: "Invalid upload request. Please try again." },
      { status: 400 }
    );
  }
}
