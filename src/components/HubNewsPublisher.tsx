
"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase";
import { publishHubPost } from "@/app/admin/computer-village/actions";

type CategoryOption = {
  label: string;
  contentType: "news" | "market_update" | "deal" | "community_notice";
};

const CATEGORIES: CategoryOption[] = [
  { label: "News", contentType: "news" },
  { label: "Market Update", contentType: "market_update" },
  { label: "Deals", contentType: "deal" },
  { label: "Community Notice", contentType: "community_notice" },
];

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
  sessionId: string;
  expiresAt: string;
  files: UploadInstruction[];
  error?: string;
};

export default function HubNewsPublisher() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("News");
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  const selectedCategory =
    CATEGORIES.find((item) => item.label === category) ?? CATEGORIES[0];

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setError("");
    setMessage("");

    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) {
      setSelectedFiles([]);
      return;
    }

    if (files.length > 5) {
      setError("You can select up to five images or one video.");
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    const images = files.filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    const videos = files.filter((file) => file.type === "video/mp4");

    if (images.length + videos.length !== files.length) {
      setError(
        "Unsupported file type. Select JPG, PNG, WebP images or an MP4 video."
      );
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    if (images.length > 0 && videos.length > 0) {
      setError("Choose images or one video, not both.");
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    if (images.length > 5 || videos.length > 1) {
      setError("Select up to five images or one video.");
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    const oversizedImage = images.some(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedImage) {
      setError("Each image must be no larger than 5 MB.");
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    const oversizedVideo = videos.some(
      (file) => file.size > 50 * 1024 * 1024
    );

    if (oversizedVideo) {
      setError("The video must be no larger than 50 MB.");
      event.target.value = "";
      setSelectedFiles([]);
      return;
    }

    setSelectedFiles(files);
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index)
    );

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handlePublish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (title.trim().length < 5) {
      setError("The title must contain at least five characters.");
      return;
    }

    if (body.trim().length < 20) {
      setError("The article body must contain at least 20 characters.");
      return;
    }

    if (sourceUrl.trim()) {
      try {
        const parsedUrl = new URL(sourceUrl.trim());

        if (
          parsedUrl.protocol !== "https:" &&
          parsedUrl.protocol !== "http:"
        ) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setError("Enter a valid HTTP or HTTPS source URL.");
        return;
      }
    }

    setIsPublishing(true);

    try {
      let uploadSessionId: string | null = null;

      if (selectedFiles.length > 0) {
        setMessage("Preparing secure media uploads...");

        const sessionResponse = await fetch(
          "/api/admin/computer-village/upload-session",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              files: selectedFiles.map((file) => ({
                type: file.type,
                size: file.size,
              })),
            }),
          }
        );

        const sessionData =
          (await sessionResponse.json()) as UploadSessionResponse;

        if (!sessionResponse.ok) {
          throw new Error(
            sessionData.error || "Could not prepare media uploads."
          );
        }

        if (
          !sessionData.sessionId ||
          !Array.isArray(sessionData.files) ||
          sessionData.files.length !== selectedFiles.length
        ) {
          throw new Error("The upload service returned an invalid response.");
        }

        uploadSessionId = sessionData.sessionId;

        const supabase = createClient();

        for (let index = 0; index < selectedFiles.length; index++) {
          const file = selectedFiles[index];
          const instruction = sessionData.files[index];

          if (
            instruction.mimeType !== file.type ||
            instruction.fileSize !== file.size
          ) {
            throw new Error(
              "The selected files do not match the upload instructions."
            );
          }

          setMessage(
            `Uploading media ${index + 1} of ${selectedFiles.length}...`
          );

          const { error: uploadError } = await supabase.storage
            .from("hub-submission-media")
            .uploadToSignedUrl(
              instruction.path,
              instruction.token,
              file,
              {
                contentType: file.type,
                upsert: false,
              }
            );

          if (uploadError) {
            console.error("Admin Hub media upload failed:", uploadError);
            throw new Error(
              `Could not upload ${file.name}. Please try again.`
            );
          }
        }
      }

      setMessage("Publishing your Computer Village update...");

      const result = await publishHubPost({
        title: title.trim(),
        excerpt: excerpt.trim(),
        body: body.trim(),
        category: selectedCategory.label,
        contentType: selectedCategory.contentType,
        sourceName: sourceName.trim(),
        sourceUrl: sourceUrl.trim(),
        uploadSessionId,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      setMessage(result.message);
      setTitle("");
      setExcerpt("");
      setBody("");
      setCategory("News");
      setSourceName("");
      setSourceUrl("");
      setSelectedFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (publishError) {
      console.error("Computer Village publishing error:", publishError);

      setError(
        publishError instanceof Error
          ? publishError.message
          : "Something went wrong while publishing. Please try again."
      );

      setMessage("");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-7">
          <p className="text-xs font-bold tracking-[0.16em] text-[#009E92]">
            DIRECT PUBLICATION
          </p>

          <h2 className="mt-2 text-2xl font-black">
            Create a Hub publication
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Publish verified Computer Village news, market updates, deals and
            community notices directly to the public Hub.
          </p>
        </div>

        <form onSubmit={handlePublish} className="space-y-6">
          <div>
            <label
              htmlFor="hub-title"
              className="mb-2 block text-sm font-bold"
            >
              Publication title *
            </label>

            <input
              id="hub-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={180}
              minLength={5}
              required
              placeholder="Enter a clear and informative headline"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#009E92] focus:ring-2 focus:ring-[#009E92]/10"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {title.length}/180
            </p>
          </div>

          <div>
            <label
              htmlFor="hub-category"
              className="mb-2 block text-sm font-bold"
            >
              Category *
            </label>

            <select
              id="hub-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#009E92]"
            >
              {CATEGORIES.map((item) => (
                <option key={item.contentType} value={item.label}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hub-excerpt"
              className="mb-2 block text-sm font-bold"
            >
              Short summary
              <span className="ml-2 font-normal text-gray-400">
                Optional
              </span>
            </label>

            <textarea
              id="hub-excerpt"
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Write a short introduction to the publication..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#009E92]"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {excerpt.length}/500
            </p>
          </div>

          <div>
            <label
              htmlFor="hub-body"
              className="mb-2 block text-sm font-bold"
            >
              Article content *
            </label>

            <textarea
              id="hub-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              minLength={20}
              maxLength={30000}
              rows={12}
              required
              placeholder="Write the full news report, market update or announcement..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 leading-7 outline-none focus:border-[#009E92]"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {body.length}/30,000
            </p>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-bold">Publication media</h3>

            <p className="mt-1 text-sm text-gray-500">
              Select up to five images or one MP4 video. Images and videos
              cannot be combined in one publication.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4"
              multiple
              onChange={handleFileSelection}
              className="mt-4 block w-full rounded-xl border border-gray-300 bg-gray-50 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#0B0F12] file:px-4 file:py-2 file:font-semibold file:text-white"
            />

            {selectedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {file.type} · {(file.size / (1024 * 1024)).toFixed(2)}{" "}
                        MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      disabled={isPublishing}
                      className="shrink-0 text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-bold">Source information</h3>

            <p className="mt-1 text-sm text-gray-500">
              Optional. Include the original source when reporting information
              from another publication or organization.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="hub-source-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Source name
                </label>

                <input
                  id="hub-source-name"
                  type="text"
                  value={sourceName}
                  onChange={(event) => setSourceName(event.target.value)}
                  maxLength={180}
                  placeholder="e.g. Organization or publication name"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#009E92]"
                />
              </div>

              <div>
                <label
                  htmlFor="hub-source-url"
                  className="mb-2 block text-sm font-semibold"
                >
                  Source URL
                </label>

                <input
                  id="hub-source-url"
                  type="url"
                  value={sourceUrl}
                  onChange={(event) => setSourceUrl(event.target.value)}
                  maxLength={2000}
                  placeholder="https://example.com/article"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#009E92]"
                />
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="rounded-xl border border-[#B7E7DF] bg-[#F0FAF8] p-4 text-sm leading-6 text-[#08796F]"
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={isPublishing}
            className="flex w-full items-center justify-center rounded-xl bg-[#009E92] px-6 py-4 font-bold text-white transition hover:bg-[#007F76] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPublishing ? "Publishing..." : "Publish immediately"}
          </button>

          <p className="text-center text-xs text-gray-400">
            Publishing makes this post visible on the public Computer Village
            Hub.
          </p>
        </form>
      </section>

      <aside className="space-y-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="font-black">Publishing guidelines</h3>

          <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-600">
            <li>• Verify important claims before publishing.</li>
            <li>• Use clear, descriptive headlines.</li>
            <li>• Avoid misleading prices or promotional claims.</li>
            <li>• Credit original sources where appropriate.</li>
            <li>• Use relevant, properly authorized media.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#B7E7DF] bg-[#F0FAF8] p-6">
          <p className="text-sm font-bold text-[#08796F]">
            Direct publishing
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            This publisher is reserved for authorized Hub administrators.
            Visitor-submitted content continues through the separate
            moderation process.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="font-bold">Media limits</h3>

          <div className="mt-3 space-y-2 text-sm text-gray-600">
            <p>Images: up to 5 files, 5 MB each.</p>
            <p>Video: 1 MP4 file, maximum 50 MB.</p>
            <p>Supported images: JPG, PNG and WebP.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
