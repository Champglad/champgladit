"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/login/actions";

export default function StaffLoginForm({
  nextPath,
}: {
  nextPath: string;
}) {
  const [state, formAction, isPending] = useActionState(loginAction, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={nextPath} />

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Staff email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          placeholder="Enter your registered email"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/20"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Password
        </label>

        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={1024}
          placeholder="Enter your password"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/20"
        />
      </div>

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#00B3A4] px-5 py-3.5 font-bold text-white transition hover:bg-[#009E92] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Authenticating..." : "Sign in securely"}
      </button>
    </form>
  );
}