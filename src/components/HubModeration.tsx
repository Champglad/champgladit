
"use client";

import { useState, useTransition } from "react";
import {
  approveSubmission,
  rejectSubmission,
} from "@/app/admin/computer-village/actions";

type SubmissionMedia = {
  id: string;
  submission_id: string;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  display_order: number;
  preview_url: string | null;
};

type Submission = {
  id: string;
  submission_type: string;
  title: string;
  description: string;
  category: string | null;
  source_url: string | null;
  event_starts_at: string | null;
  event_ends_at: string | null;
  venue_name: string | null;
  venue_address: string | null;
  business_or_organization: string | null;
  submitter_name: string;
  submitter_email: string | null;
  submitter_phone: string | null;
  status: string;
  moderation_notes: string | null;
  created_at: string;
  media: SubmissionMedia[];
};

const labels: Record<string, string> = {
  news_tip: "News tip",
  market_update: "Market update",
  event: "Event or training",
  deal: "Deal or promotion",
  job: "Job vacancy",
  opportunity: "Opportunity",
  community_notice: "Community notice",
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "Unknown size";

  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

export default function HubModeration({
  submissions,
}: {
  submissions: Submission[];
}) {
  const [selectedId, setSelectedId] = useState(
    submissions[0]?.id ?? ""
  );

  const [drafts, setDrafts] = useState<
    Record<
      string,
      { title: string; body: string; category: string; notes: string }
    >
  >({});

  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const selected =
    submissions.find((item) => item.id === selectedId) ??
    submissions[0];

  const draft = selected
    ? drafts[selected.id] ?? {
        title: selected.title,
        body: selected.description,
        category: selected.category ?? "",
        notes: selected.moderation_notes ?? "",
      }
    : null;

  function updateDraft(
    field: "title" | "body" | "category" | "notes",
    value: string
  ) {
    if (!selected || !draft) return;

    setDrafts((current) => ({
      ...current,
      [selected.id]: { ...draft, [field]: value },
    }));
  }

  function approve() {
    if (!selected || !draft) return;

    if (
      !window.confirm(
        "Publish this submission on the public Computer Village Hub?"
      )
    ) {
      return;
    }

    setNotice(null);

    startTransition(async () => {
      const result = await approveSubmission(
        selected.id,
        draft.title,
        draft.body,
        draft.category
      );

      if (!result.success) {
        setNotice({ kind: "error", text: result.error });
        return;
      }

      setNotice({ kind: "success", text: result.message });
      window.location.reload();
    });
  }

  function reject() {
    if (!selected || !draft) return;

    if (!draft.notes.trim()) {
      setNotice({
        kind: "error",
        text: "Add a moderation note explaining why this submission is being rejected.",
      });
      return;
    }

    if (
      !window.confirm(
        "Reject this submission? It will not be published."
      )
    ) {
      return;
    }

    setNotice(null);

    startTransition(async () => {
      const result = await rejectSubmission(
        selected.id,
        draft.notes
      );

      if (!result.success) {
        setNotice({ kind: "error", text: result.error });
        return;
      }

      setNotice({ kind: "success", text: result.message });
      window.location.reload();
    });
  }

  if (submissions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <h2 className="text-xl font-black">
          No submissions awaiting review
        </h2>
        <p className="mt-3 text-sm text-gray-500">
          New public submissions will appear here when received.
        </p>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-black">Review queue</h2>
          <p className="mt-1 text-xs text-gray-500">
            Oldest submissions appear first.
          </p>
        </div>

        <div className="max-h-[720px] overflow-y-auto">
          {submissions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setNotice(null);
              }}
              className={`block w-full border-b border-gray-100 p-5 text-left transition hover:bg-[#F2F8F7] ${
                selected?.id === item.id
                  ? "border-l-4 border-l-[#00B3A4] bg-[#F2F8F7]"
                  : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#008F83]">
                  {labels[item.submission_type] ??
                    item.submission_type}
                </span>

                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                  {item.status.replace("_", " ")}
                </span>
              </div>

              <p className="mt-2 font-bold leading-snug">
                {item.title}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>
                  {item.submitter_name} · {formatDate(item.created_at)}
                </span>

                {item.media.length > 0 && (
                  <span className="rounded-full bg-teal-50 px-2 py-1 font-semibold text-teal-800">
                    {item.media.length} media file
                    {item.media.length === 1 ? "" : "s"}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </aside>

      {selected && draft && (
        <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#009E92]">
                SUBMISSION DETAILS
              </p>

              <h2 className="mt-2 text-xl font-black sm:text-2xl">
                {selected.title}
              </h2>

              <p className="mt-2 text-xs text-gray-500">
                Received {formatDate(selected.created_at)} · ID{" "}
                {selected.id}
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold">
              {labels[selected.submission_type] ??
                selected.submission_type}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-gray-400">
                Submitted by
              </p>
              <p className="mt-1 text-sm font-semibold">
                {selected.submitter_name}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400">
                Email
              </p>
              <p className="mt-1 break-all text-sm">
                {selected.submitter_email || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400">
                Phone
              </p>
              <p className="mt-1 text-sm">
                {selected.submitter_phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400">
                Business / organization
              </p>
              <p className="mt-1 text-sm">
                {selected.business_or_organization || "Not provided"}
              </p>
            </div>

            {selected.source_url && (
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-gray-400">
                  Source link
                </p>
                <a
                  href={selected.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 break-all text-sm font-semibold text-[#008F83] underline"
                >
                  {selected.source_url}
                </a>
              </div>
            )}

            {selected.event_starts_at && (
              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Event starts
                </p>
                <p className="mt-1 text-sm">
                  {formatDate(selected.event_starts_at)}
                </p>
              </div>
            )}

            {selected.event_ends_at && (
              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Event ends
                </p>
                <p className="mt-1 text-sm">
                  {formatDate(selected.event_ends_at)}
                </p>
              </div>
            )}

            {selected.venue_name && (
              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Venue
                </p>
                <p className="mt-1 text-sm">
                  {selected.venue_name}
                </p>
              </div>
            )}

            {selected.venue_address && (
              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Venue address
                </p>
                <p className="mt-1 text-sm">
                  {selected.venue_address}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl bg-[#F8FAFA] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
              Original submission
            </p>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {selected.description}
            </p>
          </div>

          <div className="mt-7 border-t border-gray-100 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-black">
                Submitted media
              </h3>

              <span className="text-xs text-gray-500">
                Private files · Moderator preview only
              </span>
            </div>

            {selected.media.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-500">
                No images or videos attached to this submission.
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {selected.media.map((media, index) => (
                  <div
                    key={media.id}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
                      <span className="text-xs font-bold uppercase text-gray-600">
                        {media.media_type} {index + 1}
                      </span>

                      <span className="text-xs text-gray-500">
                        {formatFileSize(media.file_size)}
                      </span>
                    </div>

                    {media.preview_url ? (
                      media.media_type === "image" ? (
                        <a
                          href={media.preview_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block bg-gray-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={media.preview_url}
                            alt={`Submission image ${index + 1}`}
                            className="max-h-80 w-full object-contain"
                          />
                        </a>
                      ) : (
                        <video
                          src={media.preview_url}
                          controls
                          preload="metadata"
                          playsInline
                          className="max-h-80 w-full bg-black"
                        >
                          Your browser does not support video playback.
                        </video>
                      )
                    ) : (
                      <div className="p-8 text-center text-sm text-red-600">
                        Preview unavailable. Refresh the moderation page
                        to generate a new preview link.
                      </div>
                    )}

                    <div className="border-t border-gray-200 px-3 py-2 text-xs text-gray-500">
                      {media.mime_type}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-7 border-t border-gray-100 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-black">
                Publication preview & editing
              </h3>

              <span className="text-xs text-gray-500">
                Changes apply to the published post, not the original
                submission.
              </span>
            </div>

            <label className="mt-5 block text-sm font-semibold">
              Published title
              <input
                value={draft.title}
                maxLength={180}
                onChange={(e) =>
                  updateDraft("title", e.target.value)
                }
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15"
              />
            </label>

            <label className="mt-4 block text-sm font-semibold">
              Category
              <input
                value={draft.category}
                maxLength={80}
                onChange={(e) =>
                  updateDraft("category", e.target.value)
                }
                placeholder="e.g. Laptop repairs"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15"
              />
            </label>

            <label className="mt-4 block text-sm font-semibold">
              Published article body
              <textarea
                value={draft.body}
                maxLength={30000}
                rows={9}
                onChange={(e) =>
                  updateDraft("body", e.target.value)
                }
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm leading-7 outline-none focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15"
              />
              <span className="mt-1 block text-right text-xs font-normal text-gray-400">
                {draft.body.length}/30,000 characters
              </span>
            </label>
          </div>

          <label className="mt-6 block text-sm font-semibold">
            Moderation notes (required when rejecting)
            <textarea
              value={draft.notes}
              maxLength={5000}
              rows={3}
              onChange={(e) =>
                updateDraft("notes", e.target.value)
              }
              placeholder="Record the reason for rejection or internal review notes."
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15"
            />
          </label>

          {notice && (
            <div
              role="status"
              className={`mt-5 rounded-lg p-4 text-sm ${
                notice.kind === "success"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {notice.text}
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={reject}
              className="rounded-lg border border-red-200 px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              Reject submission
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={approve}
              className="rounded-lg bg-[#00B3A4] px-6 py-3 text-sm font-bold text-white hover:bg-[#009E92] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Processing..." : "Approve & publish"}
            </button>
          </div>

          <p className="mt-3 text-right text-xs leading-5 text-gray-400">
            Approval publishes immediately on the public Hub. Verify
            claims, media and source details before publishing.
          </p>
        </section>
      )}
    </div>
  );
}
