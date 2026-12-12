
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

type ActionResult =
  | { success: true; message: string }
  | { success: false; error: string };

type ModeratorAccess =
  | {
      ok: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      user: { id: string };
    }
  | { ok: false; error: string };

type SubmissionMedia = {
  id: string;
  submission_id: string;
  storage_bucket: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  status: string;
};

type AdminUploadFile = {
  id: string;
  session_id: string;
  storage_path: string;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  display_order: number;
};

type PublishHubPostInput = {
  title: string;
  body: string;
  category: string;
  contentType: "news" | "market_update" | "deal" | "community_notice";
  excerpt?: string;
  sourceName?: string;
  sourceUrl?: string;
  uploadSessionId?: string | null;
};

const PRIVATE_BUCKET = "hub-submission-media";
const PUBLIC_BUCKET = "hub-published-media";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_TOTAL_FILES = 6;

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const ALLOWED_CONTENT_TYPES = [
  "news",
  "market_update",
  "deal",
  "community_notice",
] as const;

async function getModeratorClient(): Promise<ModeratorAccess> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Please sign in to access Hub moderation.",
    };
  }

  const { data: allowed, error: roleError } = await supabase.rpc(
    "has_staff_role",
    {
      allowed_roles: ["super_admin", "operations_manager"],
    }
  );

  if (roleError || allowed !== true) {
    return {
      ok: false,
      error:
        "You are not authorized to moderate Computer Village submissions.",
    };
  }

  return { ok: true, supabase, user };
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

function isValidOptionalUrl(value: string) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function createPostSlug(title: string) {
  const postId = crypto.randomUUID();

  let slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");

  if (!slug) slug = "hub-update";

  return `${slug.slice(0, 180)}-${postId.replace(/-/g, "").slice(0, 8)}`;
}

function hasValidFileSignature(
  bytes: Uint8Array,
  mimeType: string
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  if (mimeType === "video/mp4") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(4, 8)) === "ftyp"
    );
  }

  return false;
}

function getFileExtension(mimeType: string) {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "video/mp4":
      return "mp4";
    default:
      return null;
  }
}

async function removePublishedCopies(
  admin: ReturnType<typeof createAdminClient>,
  paths: string[]
) {
  if (paths.length === 0) return;

  const { error } = await admin.storage
    .from(PUBLIC_BUCKET)
    .remove(paths);

  if (error) {
    console.error("Hub published media cleanup failed:", error.message);
  }
}

async function cleanupNewPost(
  admin: ReturnType<typeof createAdminClient>,
  postId: string,
  publishedPaths: string[]
) {
  await removePublishedCopies(admin, publishedPaths);

  const { error } = await admin
    .from("hub_posts")
    .delete()
    .eq("id", postId)
    .eq("status", "draft");

  if (error) {
    console.error("Hub draft cleanup failed:", error.message);
  }
}

export async function approveSubmission(
  submissionId: string,
  title: string,
  body: string,
  category: string
): Promise<ActionResult> {
  const access = await getModeratorClient();

  if (!access.ok) {
    return { success: false, error: access.error };
  }

  if (!isValidUuid(submissionId)) {
    return { success: false, error: "Invalid submission identifier." };
  }

  const cleanTitle = title.trim();
  const cleanBody = body.trim();
  const cleanCategory = category.trim();

  if (cleanTitle.length < 5 || cleanTitle.length > 180) {
    return {
      success: false,
      error: "The title must be between 5 and 180 characters.",
    };
  }

  if (cleanBody.length < 20 || cleanBody.length > 30000) {
    return {
      success: false,
      error: "The article body must be between 20 and 30,000 characters.",
    };
  }

  const admin = createAdminClient();

  const { data: postData, error: approvalError } =
    await access.supabase.rpc("approve_hub_submission", {
      p_submission_id: submissionId,
      p_title: cleanTitle,
      p_body: cleanBody,
      p_category: cleanCategory || null,
    });

  if (approvalError) {
    console.error("Hub approval failed:", approvalError.message);

    return {
      success: false,
      error:
        "The submission could not be published. It may already have been reviewed, or the database rejected the content.",
    };
  }

  const postId =
    typeof postData === "string"
      ? postData
      : postData && typeof postData === "object" && "id" in postData
        ? String(postData.id)
        : "";

  if (!isValidUuid(postId)) {
    console.error("Hub approval returned an invalid post ID:", postData);

    return {
      success: false,
      error:
        "The article was approved, but its published post ID could not be verified. Please check the moderation records.",
    };
  }

  const { data: media, error: mediaError } = await admin
    .from("hub_submission_media")
    .select(
      "id, submission_id, storage_bucket, storage_path, mime_type, file_size, status"
    )
    .eq("submission_id", submissionId)
    .eq("status", "pending_review")
    .order("id", { ascending: true });

  if (mediaError) {
    console.error("Hub media lookup failed:", mediaError.message);

    return {
      success: false,
      error:
        "The article was published, but its media records could not be retrieved. Please contact an administrator.",
    };
  }

  const submissionMedia = (media ?? []) as SubmissionMedia[];

  if (submissionMedia.length === 0) {
    revalidatePath("/admin/computer-village");
    revalidatePath("/computer-village");

    return {
      success: true,
      message: "Submission approved and published successfully.",
    };
  }

  const invalidMedia = submissionMedia.some(
    (file) =>
      file.storage_bucket !== PRIVATE_BUCKET ||
      file.status !== "pending_review" ||
      !file.storage_path.startsWith("pending/") ||
      !file.mime_type ||
      !Number.isFinite(Number(file.file_size)) ||
      Number(file.file_size) <= 0
  );

  if (invalidMedia) {
    console.error(
      "Hub media validation failed for submission:",
      submissionId
    );

    return {
      success: false,
      error:
        "The article was published, but one or more media records failed validation. Please contact an administrator.",
    };
  }

  const publishedPaths: string[] = [];

  for (const file of submissionMedia) {
    const { data: downloadedFile, error: downloadError } = await admin.storage
      .from(PRIVATE_BUCKET)
      .download(file.storage_path);

    if (downloadError || !downloadedFile) {
      console.error("Hub media download failed:", {
        path: file.storage_path,
        error: downloadError?.message,
      });

      await removePublishedCopies(admin, publishedPaths);

      return {
        success: false,
        error:
          "The article was published, but a media file could not be retrieved. Please check the private storage file.",
      };
    }

    if (downloadedFile.size !== Number(file.file_size)) {
      console.error("Hub media size mismatch:", {
        path: file.storage_path,
        expected: file.file_size,
        actual: downloadedFile.size,
      });

      await removePublishedCopies(admin, publishedPaths);

      return {
        success: false,
        error:
          "The article was published, but a media file failed its size verification.",
      };
    }

    const { error: uploadError } = await admin.storage
      .from(PUBLIC_BUCKET)
      .upload(file.storage_path, downloadedFile, {
        contentType: file.mime_type,
        upsert: true,
        cacheControl: "3600",
      });

    if (uploadError) {
      console.error("Hub public media upload failed:", {
        path: file.storage_path,
        error: uploadError.message,
      });

      await removePublishedCopies(admin, publishedPaths);

      return {
        success: false,
        error:
          "The article was published, but its media could not be copied to public storage.",
      };
    }

    publishedPaths.push(file.storage_path);
  }

  const { error: mediaUpdateError } = await admin
    .from("hub_submission_media")
    .update({
      post_id: postId,
      storage_bucket: PUBLIC_BUCKET,
      status: "approved",
    })
    .eq("submission_id", submissionId)
    .eq("status", "pending_review")
    .eq("storage_bucket", PRIVATE_BUCKET);

  if (mediaUpdateError) {
    console.error(
      "Hub media publication record update failed:",
      mediaUpdateError.message
    );

    await removePublishedCopies(admin, publishedPaths);

    return {
      success: false,
      error:
        "The article was published, but its media records could not be finalized. Please contact an administrator.",
    };
  }

  revalidatePath("/admin/computer-village");
  revalidatePath("/computer-village");

  return {
    success: true,
    message: "Submission and media approved and published successfully.",
  };
}

export async function rejectSubmission(
  submissionId: string,
  moderationNotes: string
): Promise<ActionResult> {
  const access = await getModeratorClient();

  if (!access.ok) {
    return { success: false, error: access.error };
  }

  if (!isValidUuid(submissionId)) {
    return { success: false, error: "Invalid submission identifier." };
  }

  if (moderationNotes.trim().length > 5000) {
    return {
      success: false,
      error: "Moderation notes cannot exceed 5,000 characters.",
    };
  }

  const { error: rejectionError } = await access.supabase.rpc(
    "reject_hub_submission",
    {
      p_submission_id: submissionId,
      p_moderation_notes: moderationNotes.trim() || null,
    }
  );

  if (rejectionError) {
    console.error("Hub rejection failed:", rejectionError.message);

    return {
      success: false,
      error:
        "The submission could not be rejected. It may already have been reviewed.",
    };
  }

  const admin = createAdminClient();

  const { error: mediaUpdateError } = await admin
    .from("hub_submission_media")
    .update({ status: "rejected" })
    .eq("submission_id", submissionId)
    .eq("status", "pending_review");

  if (mediaUpdateError) {
    console.error(
      "Hub rejected media status update failed:",
      mediaUpdateError.message
    );

    return {
      success: false,
      error:
        "The submission was rejected, but its media records could not be updated. Please contact an administrator.",
    };
  }

  revalidatePath("/admin/computer-village");

  return {
    success: true,
    message: "Submission and its media have been rejected.",
  };
}

/**
 * Direct administrator publishing.
 * This action is separate from the visitor-submission moderation workflow.
 */
export async function publishHubPost(
  input: PublishHubPostInput
): Promise<ActionResult> {
  const access = await getModeratorClient();

  if (!access.ok) {
    return { success: false, error: access.error };
  }

  if (!input || typeof input !== "object") {
    return { success: false, error: "Invalid publishing request." };
  }

  const title = String(input.title ?? "").trim();
  const body = String(input.body ?? "").trim();
  const category = String(input.category ?? "").trim();
  const contentType = input.contentType;

  const excerpt = String(input.excerpt ?? "").trim();
  const sourceName = String(input.sourceName ?? "").trim();
  const sourceUrl = String(input.sourceUrl ?? "").trim();
  const uploadSessionId = input.uploadSessionId
    ? String(input.uploadSessionId)
    : null;

  if (title.length < 5 || title.length > 180) {
    return {
      success: false,
      error: "The title must be between 5 and 180 characters.",
    };
  }

  if (body.length < 20 || body.length > 30000) {
    return {
      success: false,
      error: "The article body must be between 20 and 30,000 characters.",
    };
  }

  if (!category || category.length > 80) {
    return {
      success: false,
      error: "Please provide a category of no more than 80 characters.",
    };
  }

  if (
    !ALLOWED_CONTENT_TYPES.includes(
      contentType as (typeof ALLOWED_CONTENT_TYPES)[number]
    )
  ) {
    return {
      success: false,
      error: "Select a valid post type.",
    };
  }

  if (excerpt.length > 500) {
    return {
      success: false,
      error: "The short summary cannot exceed 500 characters.",
    };
  }

  if (sourceName.length > 180 || sourceUrl.length > 2000) {
    return {
      success: false,
      error: "The source information is too long.",
    };
  }

  if (!isValidOptionalUrl(sourceUrl)) {
    return {
      success: false,
      error: "The source URL must be a valid HTTP or HTTPS address.",
    };
  }

  if (uploadSessionId && !isValidUuid(uploadSessionId)) {
    return {
      success: false,
      error: "Invalid media upload session.",
    };
  }

  const admin = createAdminClient();

  let uploadFiles: AdminUploadFile[] = [];

  if (uploadSessionId) {
    const { data: session, error: sessionError } = await admin
      .from("hub_upload_sessions")
      .select("id, created_by, used_at, expires_at")
      .eq("id", uploadSessionId)
      .maybeSingle();

    if (sessionError || !session) {
      return {
        success: false,
        error: "The media upload session could not be found.",
      };
    }

    if (session.created_by !== access.user.id) {
      return {
        success: false,
        error: "This media upload session does not belong to your account.",
      };
    }

    if (session.used_at) {
      return {
        success: false,
        error: "This media upload session has already been used.",
      };
    }

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      return {
        success: false,
        error: "The media upload session has expired. Please upload again.",
      };
    }

    const { data: files, error: filesError } = await admin
      .from("hub_upload_session_files")
      .select(
        "id, session_id, storage_path, media_type, mime_type, file_size, display_order"
      )
      .eq("session_id", uploadSessionId)
      .order("display_order", { ascending: true });

    if (filesError) {
      console.error("Admin upload file lookup failed:", filesError.message);

      return {
        success: false,
        error: "The uploaded media records could not be retrieved.",
      };
    }

    uploadFiles = (files ?? []) as AdminUploadFile[];

    if (uploadFiles.length === 0 || uploadFiles.length > MAX_TOTAL_FILES) {
      return {
        success: false,
        error: "The upload session does not contain a valid set of files.",
      };
    }

    const images = uploadFiles.filter((file) => file.media_type === "image");
    const videos = uploadFiles.filter((file) => file.media_type === "video");

    if (
      (images.length > 0 && videos.length > 0) ||
      images.length > MAX_IMAGES ||
      videos.length > 1
    ) {
      return {
        success: false,
        error: "Upload up to five images or one video, not both.",
      };
    }

    for (const file of uploadFiles) {
      const expectedPrefix = `admin-pending/${uploadSessionId}/`;

      if (!file.storage_path.startsWith(expectedPrefix)) {
        return {
          success: false,
          error: "An uploaded file has an invalid storage path.",
        };
      }

      if (
        file.media_type === "image" &&
        (!IMAGE_MIME_TYPES.includes(file.mime_type) ||
          Number(file.file_size) > MAX_IMAGE_SIZE)
      ) {
        return {
          success: false,
          error: "An image has an unsupported format or exceeds 5 MB.",
        };
      }

      if (
        file.media_type === "video" &&
        (file.mime_type !== "video/mp4" ||
          Number(file.file_size) > MAX_VIDEO_SIZE)
      ) {
        return {
          success: false,
          error: "The video must be an MP4 file no larger than 50 MB.",
        };
      }

      if (
        !Number.isFinite(Number(file.file_size)) ||
        Number(file.file_size) <= 0
      ) {
        return {
          success: false,
          error: "An uploaded file has invalid size information.",
        };
      }
    }
  }

  const postId = crypto.randomUUID();
  const slug = createPostSlug(title);

  const { error: draftError } = await admin.from("hub_posts").insert({
    id: postId,
    content_type: contentType,
    title,
    slug,
    excerpt: excerpt || body.slice(0, 500),
    body,
    category,
    source_name: sourceName || null,
    source_url: sourceUrl || null,
    status: "draft",
    created_by: access.user.id,
  });

  if (draftError) {
    console.error("Hub draft creation failed:", draftError.message);

    return {
      success: false,
      error: "The post could not be created. Please try again.",
    };
  }

  const publishedPaths: string[] = [];
  const mediaRows: Array<{
    post_id: string;
    media_type: "image" | "video";
    storage_bucket: string;
    storage_path: string;
    mime_type: string;
    file_size: number;
    display_order: number;
    created_by: string;
  }> = [];

  for (const file of uploadFiles) {
    const { data: downloadedFile, error: downloadError } = await admin.storage
      .from(PRIVATE_BUCKET)
      .download(file.storage_path);

    if (downloadError || !downloadedFile) {
      console.error("Admin media download failed:", {
        path: file.storage_path,
        error: downloadError?.message,
      });

      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "An uploaded media file could not be retrieved.",
      };
    }

    if (downloadedFile.size !== Number(file.file_size)) {
      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "An uploaded media file failed its size verification.",
      };
    }

    const bytes = new Uint8Array(await downloadedFile.arrayBuffer());

    if (!hasValidFileSignature(bytes, file.mime_type)) {
      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "A file's actual format does not match its declared type.",
      };
    }

    const extension = getFileExtension(file.mime_type);

    if (!extension) {
      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "An uploaded file has an unsupported format.",
      };
    }

    const publicPath = `published/${postId}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await admin.storage
      .from(PUBLIC_BUCKET)
      .upload(publicPath, downloadedFile, {
        contentType: file.mime_type,
        upsert: false,
        cacheControl: "3600",
      });

    if (uploadError) {
      console.error("Admin public media upload failed:", {
        path: publicPath,
        error: uploadError.message,
      });

      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "A media file could not be copied to public storage.",
      };
    }

    publishedPaths.push(publicPath);

    mediaRows.push({
      post_id: postId,
      media_type: file.media_type,
      storage_bucket: PUBLIC_BUCKET,
      storage_path: publicPath,
      mime_type: file.mime_type,
      file_size: Number(file.file_size),
      display_order: file.display_order,
      created_by: access.user.id,
    });
  }

  if (mediaRows.length > 0) {
    const { error: mediaInsertError } = await admin
      .from("hub_post_media")
      .insert(mediaRows);

    if (mediaInsertError) {
      console.error(
        "Admin post media record creation failed:",
        mediaInsertError.message
      );

      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error: "The post media records could not be saved.",
      };
    }
  }

  // Reserve the upload session so it cannot be reused.
  if (uploadSessionId) {
    const { data: consumedSession, error: consumeError } = await admin
      .from("hub_upload_sessions")
      .update({ used_at: new Date().toISOString() })
      .eq("id", uploadSessionId)
      .eq("created_by", access.user.id)
      .is("used_at", null)
      .gt("expires_at", new Date().toISOString())
      .select("id")
      .maybeSingle();

    if (consumeError || !consumedSession) {
      console.error("Admin upload session reservation failed:", {
        error: consumeError?.message,
      });

      await cleanupNewPost(admin, postId, publishedPaths);

      return {
        success: false,
        error:
          "The upload session could not be secured. Please upload the media again.",
      };
    }
  }

  // Publishing is deliberately the final database operation.
  const publishedAt = new Date().toISOString();

  const { error: publishError } = await admin
    .from("hub_posts")
    .update({
      status: "published",
      published_at: publishedAt,
      reviewed_by: access.user.id,
      reviewed_at: publishedAt,
      updated_at: publishedAt,
    })
    .eq("id", postId)
    .eq("status", "draft");

  if (publishError) {
    console.error("Direct Hub publishing failed:", publishError.message);

    await cleanupNewPost(admin, postId, publishedPaths);

    if (uploadSessionId) {
      await admin
        .from("hub_upload_sessions")
        .update({ used_at: null })
        .eq("id", uploadSessionId)
        .eq("created_by", access.user.id);
    }

    return {
      success: false,
      error: "The post could not be published. Please try again.",
    };
  }

  revalidatePath("/admin/computer-village");
  revalidatePath("/admin/computer-village/publish");
  revalidatePath("/computer-village");

  return {
    success: true,
    message: "Your Computer Village post has been published successfully.",
  };
}