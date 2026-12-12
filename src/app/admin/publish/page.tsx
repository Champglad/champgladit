
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import HubNewsPublisher from "@/components/HubNewsPublisher";

export const instant = false;

export default async function ComputerVillagePublishPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/publish");
  }

  const { data: isAuthorized, error } = await supabase.rpc(
    "has_staff_role",
    {
      allowed_roles: ["super_admin", "operations_manager"],
    }
  );

  if (error || !isAuthorized) {
    return (
      <main className="min-h-screen bg-[#F5F8F8] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#0B0F12]">
            Access denied
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            You are not authorized to publish Computer Village updates.
          </p>
          <Link
            href="/computer-village"
            className="mt-6 inline-flex rounded-xl bg-[#009E92] px-5 py-3 text-sm font-semibold text-white"
          >
            Return to Computer Village Hub
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F8F8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#009E92]">
              COMPUTER VILLAGE HUB
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[#0B0F12] sm:text-3xl">
              News Publisher
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Publish official market news, updates, deals and community
              notices.
            </p>
          </div>

          <Link
            href="/admin/computer-village"
            className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to Moderation Queue
          </Link>
        </div>

        <HubNewsPublisher />
      </div>
    </main>
  );
}
