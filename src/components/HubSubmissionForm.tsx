"use client";

import { useState, type FormEvent } from "react";

const submissionTypes = [
  { value: "news_tip", label: "News tip" },
  { value: "market_update", label: "Market update" },
  { value: "event", label: "Event or training" },
  { value: "deal", label: "Deal or promotion" },
  { value: "job", label: "Job vacancy" },
  { value: "opportunity", label: "Other opportunity" },
  { value: "community_notice", label: "Community notice" },
] as const;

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
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const isEvent = form.submissionType === "event";

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    setSubmitting(true);

    try {
      const response = await fetch("/api/computer-village/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, startedAt }),
      });

      const result = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        throw new Error(result.error || "We could not submit your information. Please try again.");
      }

      setSuccess(true);
      setMessage(result.message || "Your submission has been received for review.");
      setForm(initialForm);
    } catch (error) {
      setSuccess(false);
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#0B0F12] outline-none transition placeholder:text-gray-400 focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/15";
  const labelClass = "block text-sm font-semibold text-gray-700";

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-10 max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm sm:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className={labelClass}>
          What are you submitting? *
          <select
            required
            value={form.submissionType}
            onChange={(event) => update("submissionType", event.target.value)}
            className={inputClass}
          >
            {submissionTypes.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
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
            onChange={(event) => update("description", event.target.value)}
            minLength={20}
            maxLength={10000}
            rows={6}
            placeholder="Provide the details. Include dates, relevant context and contact information where appropriate."
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-gray-400">{form.description.length}/10,000 characters</span>
        </label>

        {isEvent && (
          <>
            <label className={labelClass}>
              Event start date and time *
              <input
                required
                type="datetime-local"
                value={form.eventStartsAt}
                onChange={(event) => update("eventStartsAt", event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Event end date and time
              <input
                type="datetime-local"
                value={form.eventEndsAt}
                onChange={(event) => update("eventEndsAt", event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Venue name
              <input
                value={form.venueName}
                onChange={(event) => update("venueName", event.target.value)}
                maxLength={180}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Venue address
              <input
                value={form.venueAddress}
                onChange={(event) => update("venueAddress", event.target.value)}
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
            onChange={(event) => update("businessOrOrganization", event.target.value)}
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

        <div className="sm:col-span-2 border-t border-gray-100 pt-5">
          <h3 className="font-bold text-[#0B0F12]">Your contact details</h3>
          <p className="mt-1 text-xs leading-6 text-gray-500">
            We may contact you to verify the information. Your contact details will not be displayed publicly.
          </p>
        </div>

        <label className={labelClass}>
          Your name *
          <input
            required
            value={form.submitterName}
            onChange={(event) => update("submitterName", event.target.value)}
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
            onChange={(event) => update("submitterEmail", event.target.value)}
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
            onChange={(event) => update("submitterPhone", event.target.value)}
            maxLength={40}
            autoComplete="tel"
            placeholder="e.g. 080..."
            className={inputClass}
          />
        </label>
      </div>

      {/* Honeypot field: real visitors should never fill this in. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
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

      {message && (
        <div role="status" className={`mt-6 rounded-lg p-4 text-sm ${success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
          {message}
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-6 text-gray-500">
          Every submission is reviewed. Sending this form does not guarantee publication.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#00B3A4] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#009E92] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit for review"}
        </button>
      </div>
    </form>
  );
}
