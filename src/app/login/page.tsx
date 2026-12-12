
import type { Metadata } from "next";
import StaffLoginForm from "@/components/StaffLoginForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Staff Login",
  description: "Secure staff authentication portal.",
  robots: {
    index: false,
    follow: false,
  },
};

type LoginPageProps = {
  searchParams: Promise<{
    next?: string | string[];
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  const requestedPath = Array.isArray(params.next)
    ? params.next[0]
    : params.next;

  const nextPath =
    requestedPath?.startsWith("/") &&
    !requestedPath.startsWith("//") &&
    !requestedPath.startsWith("/login")
      ? requestedPath
      : "/admin/computer-village";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0F12] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00B3A4] text-2xl font-black text-white">
            C
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            CHAMPGLAD
          </h1>

          <p className="mt-1 text-sm font-medium tracking-widest text-[#00B3A4]">
            ICT SERVICES LIMITED
          </p>
        </div>

        <section className="rounded-3xl bg-white p-7 shadow-2xl sm:p-9">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#009E92]">
              Staff Access Portal
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Sign in with your authorized staff account to access the
              Computer Village moderation dashboard.
            </p>
          </div>

          <StaffLoginForm nextPath={nextPath} />

          <div className="mt-7 border-t border-gray-100 pt-5 text-center">
            <p className="text-xs leading-5 text-gray-500">
              Restricted access. Only authorized Super Administrators and
              Operations Managers may enter.
            </p>
          </div>
        </section>

        <p className="mt-7 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} CHAMPGLAD ICT SERVICES LIMITED
        </p>
      </div>
    </main>
  );
}
