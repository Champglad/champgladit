
"use client";

import { FormEvent, useState } from "react";

type ProductEnquiryFormProps = {
  productId: string;
  productName: string;
  productSlug: string;
  price: number;
  currency: string;
};

export default function ProductEnquiryForm({
  productId,
  productName,
  productSlug,
  price,
  currency,
}: ProductEnquiryFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [message, setMessage] = useState(
    `Hello, I am interested in purchasing the ${productName}. Please provide more information about its availability and ordering process.`
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enquiryNumber, setEnquiryNumber] = useState("");

  const formattedPrice = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 0,
  }).format(price);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/product-enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          productSlug,
          customerName,
          customerEmail,
          customerPhone,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to submit your enquiry.");
        return;
      }

      setEnquiryNumber(result.enquiryNumber);
    } catch {
      setError(
        "We could not connect to our server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (enquiryNumber) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>

        <h3 className="mt-4 text-xl font-bold text-gray-900">
          Enquiry submitted successfully
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Thank you for contacting CHAMPGLAD ICT SERVICES LIMITED. Your
          enquiry has been received.
        </p>

        <div className="mt-5 rounded-xl border border-emerald-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Your enquiry reference
          </p>

          <p className="mt-2 break-all text-lg font-bold text-gray-900">
            {enquiryNumber}
          </p>
        </div>

        <p className="mt-4 text-xs leading-5 text-gray-500">
          Keep this reference for future communication about your enquiry.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#00998d]">
          Product enquiry
        </p>

        <h3 className="mt-2 text-xl font-bold text-gray-900">
          Interested in this product?
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Send us your details and our team can assist with availability,
          product information and ordering.
        </p>
      </div>

      <div className="mb-6 rounded-xl bg-gray-50 p-4">
        <p className="text-sm font-semibold text-gray-900">
          {productName}
        </p>

        <p className="mt-1 text-lg font-bold text-[#008f83]">
          {formattedPrice}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Listed price. Availability must be reconfirmed before payment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="customerName"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Full name <span className="text-red-500">*</span>
          </label>

          <input
            id="customerName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="Enter your full name"
            className="min-h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/10"
          />
        </div>

        <div>
          <label
            htmlFor="customerPhone"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Phone number <span className="text-red-500">*</span>
          </label>

          <input
            id="customerPhone"
            type="tel"
            autoComplete="tel"
            required
            minLength={7}
            maxLength={30}
            value={customerPhone}
            onChange={(event) => setCustomerPhone(event.target.value)}
            placeholder="e.g. 08012345678"
            className="min-h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/10"
          />
        </div>

        <div>
          <label
            htmlFor="customerEmail"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Email address <span className="text-gray-400">(optional)</span>
          </label>

          <input
            id="customerEmail"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={customerEmail}
            onChange={(event) => setCustomerEmail(event.target.value)}
            placeholder="you@example.com"
            className="min-h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/10"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Your message <span className="text-red-500">*</span>
          </label>

          <textarea
            id="message"
            required
            minLength={5}
            maxLength={2000}
            rows={5}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/10"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {message.length}/2000
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#00B3A4] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00998d] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting enquiry..." : "Submit product enquiry"}
        </button>

        <p className="text-center text-xs leading-5 text-gray-500">
          Your contact details will be used to respond to this product enquiry.
        </p>
      </form>
    </div>
  );
}
