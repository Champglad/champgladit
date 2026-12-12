
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase";

const submissionTypes = [
  { value: "news_tip", label: "News tip" },
  { value: "market_update", label: "Market update" },
  { value: "event", label: "Event or training" },
  { value: "deal", label: "Deal or promotion" },
  { value: "job", label: "Job vacancy" },
  { value: "opportunity", label: "Other opportunity" },
  { value: "community_notice", label: "Community notice" },
] as const;

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type FormState = {
  submissionType: string;
  title: string;
  description: string;
  category: string;
  sourceUrl: string;
  eventStartsAt: string;
  eventEndsAt: string;
  venueName: string;
  venueAddress: string;
  businessOrOrganization: string;
  submitterName: string;
  submitterEmail: string;
  submitterPhone: string;
  website: string;
};

type UploadInstruction = {
  path: string;
  token: string;
  signedUrl: string;
  mediaType: "image" | "video";
  mimeType: string;
  fileSize: number;
  displayOrder: number;
};

type UploadSessionResponse = {
  sessionId?: string;
  expiresAt?: string;
  ignored?: boolean;
  files?: UploadInstruction[];
  error?: string;
};

type SubmissionResponse = {
  error?: string;
  message?: string;
};

const initialForm: FormState = {
  submissionType: "news_tip",
  title: "",
  description: "",
  category: "",
  sourceUrl: "",
  eventStartsAt: "",
  eventEndsAt: "",
  venueName: "",
  venueAddress: "",
  businessOrOrganization: "",
  submitterName: "",
  submitterEmail: "",
  submitterPhone: "",
  website: "",
};

export default function HubSubmissionForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [startedAt] = useState(() => Date.now());
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const isEvent = form.submissionType === "event";

  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  function update<K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const incomingFiles = Array.from(event.target.files || []);

    // Allow selecting the same file again after removing it.
    event.target.value = "";

    if (incomingFiles.length === 0) return;

    const combinedFiles = [...selectedFiles, ...incomingFiles];

    if (combinedFiles.length > 6) {
      setMessage("You can select a maximum of 5 images and 1 video.");
      setSuccess(false);
      return;
    }

    let imageCount = 0;
    let videoCount = 0;

    for (const file of combinedFiles) {
      if (allowedImageTypes.includes(file.type)) {
        imageCount++;

        if (imageCount > MAX_IMAGES) {
          setMessage("You can upload a maximum of 5 images.");
          setSuccess(false);
          return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
          setMessage(`"${file.name}" exceeds the 5 MB image limit.`);
          setSuccess(false);
          return;
        }

        continue;
      }

      if (file.type === "video/mp4") {
        videoCount++;

        if (videoCount > 1) {
          setMessage("You can upload only one video.");
          setSuccess(false);
          return;
        }

        if (file.size > MAX_VIDEO_SIZE) {
          setMessage("Your video exceeds the 50 MB limit.");
          setSuccess(false);
          return;
        }

        continue;
      }

      setMessage(
        `"${file.name}" is not supported. Use JPG, PNG, WebP or MP4.`
      );
      setSuccess(false);
      return;
    }

    setSelectedFiles(combinedFiles);
    setMessage("");
    setSuccess(false);
  }

  function removeFile(index: number) {
    setSelectedFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index)
    );
  }

  async function uploadSelectedFiles(): Promise<string | null> {
    if (selectedFiles.length === 0) return null;

    setUploadStatus("Preparing your media uploads...");

    const sessionResponse = await fetch(
      "/api/computer-village/upload-session",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          files: selectedFiles.map((file) => ({
            name: file.name,
            type: file.type,
            size: file.size,
          })),
          website: form.website,
          startedAt,
        }),
      }
    );

    const sessionResult =
      (await sessionResponse.json()) as UploadSessionResponse;

    if (!sessionResponse.ok) {
      throw new Error(
        sessionResult.error || "We could not prepare your media uploads."
      );
    }

    // Honeypot submissions should not upload any files.
    if (sessionResult.ignored) {
      return null;
    }

    if (
      !sessionResult.sessionId ||
      !Array.isArray(sessionResult.files) ||
      sessionResult.files.length !== selectedFiles.length
    ) {
      throw new Error("The upload session returned an invalid response.");
    }

    const supabase = createClient();

    for (let index = 0; index < sessionResult.files.length; index++) {
      const instruction = sessionResult.files[index];
      const file = selectedFiles[index];

      if (
        instruction.mimeType !== file.type ||
        instruction.fileSize !== file.size
      ) {
        throw new Error("The selected files do not match the upload instructions.");
      }

      setUploadStatus(
        `Uploading media ${index + 1} of ${sessionResult.files.length}...`
      );

      const { error: uploadError } = await supabase.storage
        .from("hub-submission-media")
        .uploadToSignedUrl(
          instruction.path,
          instruction.token,
          file,
          {
            contentType: instruction.mimeType,
            upsert: false,
          }
        );

      if (uploadError) {
        console.error("Hub media upload failed:", uploadError.message);

        throw new Error(
          `We could not upload "${file.name}". Please try again.`
        );
      }
    }

    return sessionResult.sessionId;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setSuccess(false);
    setSubmitting(true);
    setUploadStatus("");

    try {
      // Upload media first, if the visitor selected any files.
      const uploadSessionId = await uploadSelectedFiles();

      setUploadStatus("Submitting your information for review...");

      const response = await fetch("/api/computer-village/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          startedAt,
          uploadSessionId,
        }),
      });

      const result = (await response.json()) as SubmissionResponse;

      if (!response.ok) {
        throw new Error(
          result.error ||
            "We could not submit your information. Please try again."
        );
      }

      setSuccess(true);
      setMessage(
        result.message ||
          "Your submission has been received for review."
      );

      setForm(initialForm);
      setSelectedFiles([]);
      setUploadStatus("");
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setUploadStatus("");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#0B0F12] outline-none transition placeholder:text-gray-400 focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15";

  const labelClass = "block text-sm font-semibold text-gray-700";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-10 max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm sm:p-8"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <label className={labelClass}>
          What are you submitting? *
          <select
            required
            value={form.submissionType}
            onChange={(event) =>
              update("submissionType", event.target.value)
            }
            className={inputClass}
          >
            {submissionTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Category (optional)
          <input
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
            maxLength={80}
            placeholder="e.g. Laptop repairs, smartphones"
            className={inputClass}
          />
        </label>

        <label className={`${labelClass} sm:col-span-2`}>
          Title *
          <input
            required
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            minLength={5}
            maxLength={180}
            placeholder="Give your update a clear title"
            className={inputClass}
          />
        </label>

        <label className={`${labelClass} sm:col-span-2`}>
          Description *
          <textarea
            required
            value={form.description}
            onChange={(event) =>
              update("description", event.target.value)
            }
            minLength={10}
            maxLength={10000}
            rows={6}
            placeholder="Provide the details. Include dates, relevant context and contact information where appropriate."
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-gray-400">
            {form.description.length}/10,000 characters
          </span>
        </label>

        {isEvent && (
          <>
            <label className={labelClass}>
              Event start date and time *
              <input
                required
                type="datetime-local"
                value={form.eventStartsAt}
                onChange={(event) =>
                  update("eventStartsAt", event.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Event end date and time
              <input
                type="datetime-local"
                value={form.eventEndsAt}
                onChange={(event) =>
                  update("eventEndsAt", event.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Venue name
              <input
                value={form.venueName}
                onChange={(event) =>
                  update("venueName", event.target.value)
                }
                maxLength={180}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Venue address
              <input
                value={form.venueAddress}
                onChange={(event) =>
                  update("venueAddress", event.target.value)
                }
                maxLength={300}
                className={inputClass}
              />
            </label>
          </>
        )}

        <label className={labelClass}>
          Business or organisation
          <input
            value={form.businessOrOrganization}
            onChange={(event) =>
              update("businessOrOrganization", event.target.value)
            }
            maxLength={180}
            placeholder="If applicable"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Source or reference link
          <input
            type="url"
            value={form.sourceUrl}
            onChange={(event) => update("sourceUrl", event.target.value)}
            maxLength={2048}
            placeholder="https://..."
            className={inputClass}
          />
        </label>

        {/* Media uploads */}
        <div className="sm:col-span-2 border-t border-gray-100 pt-5">
          <h3 className="font-bold text-[#0B0F12]">
            Photos and video (optional)
          </h3>

          <p className="mt-1 text-xs leading-6 text-gray-500">
            Add up to 5 photos and 1 MP4 video. Each photo can be up to
            5 MB, and the video can be up to 50 MB. Your media will
            remain private until a moderator approves your submission.
          </p>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-[#00B3A4] hover:bg-teal-50/40">
            <span className="text-sm font-bold text-[#0B0F12]">
              Select photos or video
            </span>

            <span className="mt-1 text-xs text-gray-500">
              JPG, PNG, WebP or MP4
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4"
              multiple
              disabled={submitting}
              onChange={handleFileSelection}
              className="sr-only"
            />
          </label>

          {selectedFiles.length > 0 && (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-800">
                  Selected media
                </h4>
                <span className="text-xs text-gray-500">
                  {selectedFiles.length}/6 files
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                  >
                    {file.type.startsWith("image/") ? (
                      <img
                        src={previews[index]}
                        alt={`Selected image ${index + 1}`}
                        className="h-32 w-full object-cover"
                      />
                    ) : (
                      <video
                        src={previews[index]}
                        controls
                        preload="metadata"
                        className="h-32 w-full bg-black object-contain"
                      />
                    )}

                    <div className="p-2">
                      <p className="truncate text-xs font-medium text-gray-700">
                        {file.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => removeFile(index)}
                        className="mt-2 text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sm:col-span-2 border-t border-gray-100 pt-5">
          <h3 className="font-bold text-[#0B0F12]">
            Your contact details
          </h3>
          <p className="mt-1 text-xs leading-6 text-gray-500">
            We may contact you to verify the information. Your contact
            details will not be displayed publicly.
          </p>
        </div>

        <label className={labelClass}>
          Your name *
          <input
            required
            value={form.submitterName}
            onChange={(event) =>
              update("submitterName", event.target.value)
            }
            minLength={2}
            maxLength={120}
            autoComplete="name"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Email address
          <input
            type="email"
            value={form.submitterEmail}
            onChange={(event) =>
              update("submitterEmail", event.target.value)
            }
            maxLength={254}
            autoComplete="email"
            className={inputClass}
          />
        </label>

        <label className={`${labelClass} sm:col-span-2`}>
          Phone number
          <input
            type="tel"
            value={form.submitterPhone}
            onChange={(event) =>
              update("submitterPhone", event.target.value)
            }
            maxLength={40}
            autoComplete="tel"
            placeholder="e.g. 080..."
            className={inputClass}
          />
        </label>
      </div>

      {/* Honeypot field: real visitors should never fill this in. */}
      <div
        aria-hidden="true"
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label>
          Leave this field empty
          <input
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </label>
      </div>

      {uploadStatus && (
        <div
          role="status"
          className="mt-6 rounded-lg bg-teal-50 p-4 text-sm text-teal-800"
        >
          {uploadStatus}
        </div>
      )}

      {message && (
        <div
          role="status"
          className={`mt-6 rounded-lg p-4 text-sm ${
            success
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-6 text-gray-500">
          Every submission is reviewed. Sending this form does not
          guarantee publication.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#00B3A4] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#009E92] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Please wait..."
            : "Submit for review"}
        </button>
      </div>
    </form>
  );
}
