
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import HubModeration from "@/components/HubModeration";

export const instant = false;

export const metadata = {
  title: "IDEYCV | Computer Village Hub Moderation",
  robots: { index: false, follow: false },
};

type SubmissionMedia = {
  id: string;
  submission_id: string;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  display_order: number;
  preview_url: string | null;
};

export default async function ComputerVillageModerationPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/admin/computer-village");
  }

  const { data: allowed, error: roleError } = await supabase.rpc(
    "has_staff_role",
    {
      allowed_roles: ["super_admin", "operations_manager"],
    }
  );

  if (roleError || allowed !== true) {
    console.error("HUB MODERATOR AUTHORIZATION ERROR:", {
      message: roleError?.message,
      code: roleError?.code,
      details: roleError?.details,
      hint: roleError?.hint,
    });

    return (
      <main className="min-h-screen bg-[#F5F8F8] px-5 py-16 text-[#0B0F12]">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black">Access restricted</h1>

          <p className="mt-3 leading-7 text-gray-600">
            This area is available only to active Super Admins and Operations
            Managers.
          </p>

          <Link
            href="/computer-village"
            className="mt-6 inline-flex font-bold text-[#008F83] hover:underline"
          >
            Return to Computer Village Hub
          </Link>
        </div>
      </main>
    );
  }

  const { data, error } = await supabase
    .from("hub_submissions")
    .select(
      "id, submission_type, title, description, category, source_url, event_starts_at, event_ends_at, venue_name, venue_address, business_or_organization, submitter_name, submitter_email, submitter_phone, status, moderation_notes, created_at"
    )
    .in("status", ["pending_review", "reviewing", "accepted"])
    .order("created_at", { ascending: true })
    .limit(100);

  if (error) {
    console.error("HUB SUBMISSIONS DATABASE ERROR:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
  }

  const submissions = data ?? [];
  let mediaBySubmission: Record<string, SubmissionMedia[]> = {};

  if (submissions.length > 0) {
    try {
      const admin = createAdminClient();
      const submissionIds = submissions.map((submission) => submission.id);

      const { data: mediaRows, error: mediaError } = await admin
        .from("hub_submission_media")
        .select(
          "id, submission_id, media_type, storage_bucket, storage_path, mime_type, file_size, display_order, status"
        )
        .in("submission_id", submissionIds)
        .eq("storage_bucket", "hub-submission-media")
        .eq("status", "pending_review")
        .order("display_order", { ascending: true });

      if (mediaError) {
        console.error("HUB SUBMISSION MEDIA DATABASE ERROR:", {
          message: mediaError.message,
          code: mediaError.code,
          details: mediaError.details,
          hint: mediaError.hint,
        });
      } else {
        const signedMedia = await Promise.all(
          (mediaRows ?? []).map(async (media) => {
            const { data: signedData, error: signedError } = await admin.storage
              .from("hub-submission-media")
              .createSignedUrl(media.storage_path, 60 * 60);

            if (signedError) {
              console.error("HUB MEDIA SIGNED URL ERROR:", {
                mediaId: media.id,
                message: signedError.message,
              });
            }

            return {
              id: media.id,
              submission_id: media.submission_id,
              media_type: media.media_type as "image" | "video",
              mime_type: media.mime_type,
              file_size: Number(media.file_size),
              display_order: media.display_order,
              preview_url: signedData?.signedUrl ?? null,
            };
          })
        );

        mediaBySubmission = signedMedia.reduce<
          Record<string, SubmissionMedia[]>
        >((grouped, media) => {
          if (!grouped[media.submission_id]) {
            grouped[media.submission_id] = [];
          }

          grouped[media.submission_id].push(media);
          return grouped;
        }, {});
      }
    } catch (mediaLoadError) {
      console.error("HUB MEDIA LOADING FAILED:", mediaLoadError);
    }
  }

  const submissionsWithMedia = submissions.map((submission) => ({
    ...submission,
    media: mediaBySubmission[submission.id] ?? [],
  }));

  return (
    <main className="min-h-screen bg-[#F5F8F8] text-[#0B0F12]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#009E92]">
              IDEYCV · ADMINISTRATION
            </p>

            <h1 className="mt-1 text-2xl font-black sm:text-3xl">
              Computer Village Hub
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Submission moderation
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/publish"
              className="rounded-lg bg-[#009E92] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#008F83]"
            >
              + Publish News
            </Link>

            <Link
              href="/computer-village"
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold hover:border-[#00B3A4]"
            >
              View public Hub
            </Link>

            <Link
              href="/"
              className="rounded-lg bg-[#0B0F12] px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Main website
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-9">
        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Your account</p>
            <p className="mt-2 break-all font-bold">
              {user.email ?? user.id}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Review queue</p>
            <p className="mt-2 text-3xl font-black">
              {submissions.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Permission</p>
            <p className="mt-2 font-bold text-[#008F83]">
              Authorized moderator
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-700">
            We could not load submissions. Please check the server logs for
            the exact database error.
          </div>
        ) : (
          <HubModeration submissions={submissionsWithMedia} />
        )}
      </section>
    </main>
  );
}
