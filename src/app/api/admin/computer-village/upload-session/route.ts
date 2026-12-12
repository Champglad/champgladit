
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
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

const allowedVideos = new Map([
  ["video/mp4", "mp4"],
]);

type RequestedFile = {
  type?: unknown;
  size?: unknown;
};

type UploadBody = {
  files?: unknown;
};

export async function POST(request: Request) {
  let sessionId: string | null = null;

  try {
    // Verify the administrator's authenticated session.
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to publish Computer Village news." },
        { status: 401 }
      );
    }

    // Only authorized staff may create administrator upload sessions.
    const { data: allowed, error: roleError } = await supabase.rpc(
      "has_staff_role",
      {
        allowed_roles: ["super_admin", "operations_manager"],
      }
    );

    if (roleError || allowed !== true) {
      return NextResponse.json(
        { error: "You are not authorized to publish news." },
        { status: 403 }
      );
    }

    const contentLength = Number(
      request.headers.get("content-length") || "0"
    );

    if (contentLength > MAX_REQUEST_SIZE) {
      return NextResponse.json(
        { error: "The upload request is too large." },
        { status: 413 }
      );
    }

    const body = (await request.json()) as UploadBody;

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

    let imageCount = 0;
    let videoCount = 0;

    const validatedFiles: Array<{
      mediaType: "image" | "video";
      mimeType: string;
      fileSize: number;
      extension: string;
      displayOrder: number;
    }> = [];

    for (let index = 0; index < body.files.length; index++) {
      const file = body.files[index] as RequestedFile;

      if (!file || typeof file !== "object") {
        return NextResponse.json(
          { error: "One or more selected files are invalid." },
          { status: 400 }
        );
      }

      const mimeType =
        typeof file.type === "string" ? file.type.trim() : "";

      const fileSize = Number(file.size);

      if (!Number.isSafeInteger(fileSize) || fileSize <= 0) {
        return NextResponse.json(
          { error: "One or more files have an invalid size." },
          { status: 400 }
        );
      }

      const imageExtension = allowedImages.get(mimeType);

      if (imageExtension) {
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
          mediaType: "image",
          mimeType,
          fileSize,
          extension: imageExtension,
          displayOrder: index,
        });

        continue;
      }

      const videoExtension = allowedVideos.get(mimeType);

      if (videoExtension) {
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
          mediaType: "video",
          mimeType,
          fileSize,
          extension: videoExtension,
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

    // An article may have images or one video, but not both.
    if (imageCount > 0 && videoCount > 0) {
      return NextResponse.json(
        {
          error:
            "Choose either multiple images or one video for a publication, not both.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Associate the upload session with the authenticated administrator.
    const { data: session, error: sessionError } = await admin
      .from("hub_upload_sessions")
      .insert({
        created_by: user.id,
      })
      .select("id, expires_at")
      .single();

    if (sessionError || !session) {
      console.error(
        "Admin Hub upload session creation failed:",
        sessionError?.message
      );

      return NextResponse.json(
        { error: "We could not prepare your uploads." },
        { status: 500 }
      );
    }

    sessionId = session.id;

    // Administrator files use a separate path from visitor uploads.
    const filesToInsert = validatedFiles.map((file) => ({
      session_id: session.id,
      storage_path: `admin-pending/${session.id}/${crypto.randomUUID()}.${file.extension}`,
      media_type: file.mediaType,
      mime_type: file.mimeType,
      file_size: file.fileSize,
      display_order: file.displayOrder,
    }));

    const { error: insertError } = await admin
      .from("hub_upload_session_files")
      .insert(filesToInsert);

    if (insertError) {
      console.error(
        "Admin Hub upload file registration failed:",
        insertError.message
      );

      await admin
        .from("hub_upload_sessions")
        .delete()
        .eq("id", session.id);

      sessionId = null;

      return NextResponse.json(
        { error: "We could not prepare your files." },
        { status: 500 }
      );
    }

    const uploadInstructions: Array<{
      path: string;
      token: string;
      signedUrl: string;
      mediaType: string;
      mimeType: string;
      fileSize: number;
      displayOrder: number;
    }> = [];

    for (const file of filesToInsert) {
      const { data, error } = await admin.storage
        .from("hub-submission-media")
        .createSignedUploadUrl(file.storage_path, {
          upsert: false,
        });

      if (error || !data) {
        console.error(
          "Admin Hub signed upload URL creation failed:",
          error?.message
        );

        // Delete the session and its registered file records.
        await admin
          .from("hub_upload_sessions")
          .delete()
          .eq("id", session.id);

        sessionId = null;

        return NextResponse.json(
          { error: "We could not prepare your uploads." },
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
    console.error("Admin Hub upload session API error:", error);

    if (sessionId) {
      try {
        const admin = createAdminClient();

        await admin
          .from("hub_upload_sessions")
          .delete()
          .eq("id", sessionId);
      } catch (cleanupError) {
        console.error("Admin upload cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json(
      { error: "Unable to prepare administrator uploads." },
      { status: 500 }
    );
  }
}
