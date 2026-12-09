import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import HubSubmissionForm from "@/components/HubSubmissionForm";

export const instant = false;

const sections = [
  { type: "news", slug: "newsroom", anchor: "news", title: "Newsroom", description: "News and verified stories from Computer Village and the wider technology industry." },
  { type: "market_update", slug: "market", anchor: "market", title: "Market Updates", description: "Important market developments, business announcements and industry updates." },
  { type: "event", slug: "events", anchor: "events", title: "Events & Training", description: "Workshops, exhibitions, training programmes and technology events." },
  { type: "deal", slug: "deals", anchor: "deals", title: "Deals & Promotions", description: "Offers and promotions from participating Computer Village businesses." },
  { type: "opportunity", slug: "opportunities", anchor: "opportunities", title: "Jobs & Opportunities", description: "Job vacancies, internships and business opportunities." },
  { type: "community_notice", slug: "community", anchor: "community", title: "Community Notices", description: "Announcements and useful information for the Computer Village community." },
] as const;

type HubPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  content_type: string;
  category: string | null;
  published_at: string | null;
  expires_at: string | null;
  source_name: string | null;
  source_url: string | null;
  organizer_name: string | null;
  business_name: string | null;
  venue_name: string | null;
  venue_address: string | null;
  starts_at: string | null;
  ends_at: string | null;
  registration_url: string | null;
  offer_details: string | null;
  offer_url: string | null;
};

type SearchParams = Promise<{ category?: string | string[]; post?: string | string[] }>;

function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function date(value: string | null, withTime = false) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-NG", withTime
    ? { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

function categoryUrl(slug: string) {
  return `/computer-village?category=${encodeURIComponent(slug)}`;
}

function postUrl(slug: string) {
  return `/computer-village?post=${encodeURIComponent(slug)}`;
}

function PostCard({ post }: { post: HubPost }) {
  const category = sections.find((item) => item.type === post.content_type);
  return (
    <Link href={postUrl(post.slug)} className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-[#00B3A4] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B3A4]">
      <div className="flex flex-wrap items-center gap-2">
        {post.category && <span className="rounded-full bg-[#E8F8F6] px-3 py-1 text-[11px] font-bold text-[#008F83]">{post.category}</span>}
        {category && <span className="text-[11px] font-semibold text-gray-400">{category.title}</span>}
      </div>
      <h3 className="mt-4 text-lg font-bold leading-snug transition group-hover:text-[#008F83]">{post.title}</h3>
      {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">{post.excerpt}</p>}
      {post.venue_name && <p className="mt-3 text-xs text-gray-500">Venue: {post.venue_name}</p>}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-400">{post.content_type === "event" && post.starts_at ? `Event: ${date(post.starts_at)}` : `Published: ${date(post.published_at) ?? "Recently"}`}</span>
        <span className="shrink-0 text-xs font-bold text-[#008F83]">Read more →</span>
      </div>
    </Link>
  );
}

export default async function ComputerVillagePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const categorySlug = param(params.category);
  const postSlug = param(params.post);
  const selectedSection = sections.find((item) => item.slug === categorySlug);

  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("hub_posts")
    .select("id, title, slug, excerpt, body, content_type, category, published_at, expires_at, source_name, source_url, organizer_name, business_name, venue_name, venue_address, starts_at, ends_at, registration_url, offer_details, offer_url")
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", now)
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) console.error("Computer Village Hub loading error:", error.message);

  const posts: HubPost[] = (data ?? []).filter((post) => !post.expires_at || new Date(post.expires_at) > new Date());
  const selectedPost = postSlug ? posts.find((post) => post.slug === postSlug) : undefined;
  const visibleSections = selectedSection ? [selectedSection] : sections;

  return (
    <main className="min-h-screen bg-white text-[#0B0F12]">
      <div className="bg-[#0B0F12] px-5 py-3 text-center text-xs tracking-wide text-white">CHAMPGLADTECH PRESENTS · COMPUTER VILLAGE COMMUNITY HUB</div>

      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/computer-village" className="shrink-0">
            <span className="text-lg font-black tracking-tight">CHAMPGLAD<span className="text-[#00B3A4]">TECH</span></span>
            <span className="block text-[10px] font-semibold tracking-[0.18em] text-gray-500">COMPUTER VILLAGE HUB</span>
          </Link>
          <nav aria-label="Computer Village Hub categories" className="flex max-w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-gray-600">
            {sections.map((section) => (
              <Link key={section.slug} href={categoryUrl(section.slug)} className={`transition hover:text-[#009E92] ${selectedSection?.slug === section.slug ? "font-bold text-[#008F83]" : ""}`}>
                {section.slug === "newsroom" ? "Newsroom" : section.slug === "market" ? "Market" : section.slug === "events" ? "Events" : section.slug === "deals" ? "Deals" : section.slug === "opportunities" ? "Opportunities" : "Community"}
              </Link>
            ))}
          </nav>
          <Link href="/" className="shrink-0 rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-bold transition hover:border-[#00B3A4] hover:text-[#009E92]">Main Website</Link>
        </div>
      </header>

      {selectedPost ? (
        <article className="mx-auto max-w-4xl px-6 py-14 lg:py-20">
          <Link href="/computer-village" className="inline-flex items-center gap-2 text-sm font-bold text-[#008F83] hover:underline">← Back to Hub</Link>
          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">{sections.find((item) => item.type === selectedPost.content_type)?.title ?? "COMPUTER VILLAGE HUB"}</p>
            {selectedPost.category && <span className="mt-4 inline-flex rounded-full bg-[#E8F8F6] px-3 py-1 text-xs font-bold text-[#008F83]">{selectedPost.category}</span>}
            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">{selectedPost.title}</h1>
            {selectedPost.excerpt && <p className="mt-6 text-lg leading-8 text-gray-600">{selectedPost.excerpt}</p>}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-b border-gray-200 pb-6 text-xs text-gray-500">
              <span>Published: {date(selectedPost.published_at) ?? "—"}</span>
              {selectedPost.source_name && <span>Source: {selectedPost.source_name}</span>}
              {selectedPost.organizer_name && <span>Organizer: {selectedPost.organizer_name}</span>}
              {selectedPost.business_name && <span>Business: {selectedPost.business_name}</span>}
            </div>

            {selectedPost.content_type === "event" && (
              <div className="mt-7 rounded-2xl bg-[#F2F8F7] p-5">
                <h2 className="font-bold">Event information</h2>
                {selectedPost.starts_at && <p className="mt-3 text-sm text-gray-700">Starts: {date(selectedPost.starts_at, true)}</p>}
                {selectedPost.ends_at && <p className="mt-2 text-sm text-gray-700">Ends: {date(selectedPost.ends_at, true)}</p>}
                {selectedPost.venue_name && <p className="mt-2 text-sm text-gray-700">Venue: {selectedPost.venue_name}</p>}
                {selectedPost.venue_address && <p className="mt-2 text-sm text-gray-700">Address: {selectedPost.venue_address}</p>}
                {selectedPost.registration_url && <a href={selectedPost.registration_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-lg bg-[#00B3A4] px-5 py-3 text-sm font-bold text-white hover:bg-[#009E92]">Event registration ↗</a>}
              </div>
            )}

            {selectedPost.content_type === "deal" && (selectedPost.offer_details || selectedPost.offer_url) && (
              <div className="mt-7 rounded-2xl bg-[#F2F8F7] p-5">
                <h2 className="font-bold">Offer information</h2>
                {selectedPost.offer_details && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">{selectedPost.offer_details}</p>}
                {selectedPost.offer_url && <a href={selectedPost.offer_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-lg bg-[#00B3A4] px-5 py-3 text-sm font-bold text-white hover:bg-[#009E92]">View offer ↗</a>}
              </div>
            )}

            <div className="mt-10 whitespace-pre-wrap leading-8 text-gray-700">{selectedPost.body}</div>
            {selectedPost.source_url && <p className="mt-10 border-t border-gray-200 pt-6 text-sm text-gray-600">Source: <a href={selectedPost.source_url} target="_blank" rel="noreferrer" className="font-semibold text-[#008F83] underline">{selectedPost.source_name || "View original source"}</a></p>}
          </div>
        </article>
      ) : (
        <>
          {!selectedSection && (
            <section className="relative overflow-hidden bg-[#0B0F12]">
              <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#00B3A4]/20 blur-3xl" />
              <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-[#00B3A4]/10 blur-3xl" />
              <div className="relative mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
                <div className="max-w-3xl">
                  <p className="inline-flex rounded-full border border-[#00B3A4]/40 bg-[#00B3A4]/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-[#45D8CA]">THE COMPUTER VILLAGE COMMUNITY</p>
                  <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">Everything happening in<span className="block text-[#00B3A4]">Computer Village.</span></h1>
                  <p className="mt-7 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">A community information hub for news, market updates, events, business promotions, jobs and opportunities around Computer Village, Ikeja.</p>
                  <div className="mt-10 flex flex-wrap gap-4">
                    <a href="#updates" className="rounded-lg bg-[#00B3A4] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#009E92]">Explore Community Updates</a>
                    <Link href="/" className="rounded-lg border border-white/30 px-7 py-4 text-sm font-bold text-white transition hover:border-[#00B3A4] hover:text-[#45D8CA]">Visit ChampgladTech</Link>
                  </div>
                </div>
                <div className="mt-14 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
                  <div><p className="text-3xl font-black text-white">01</p><p className="mt-2 text-sm text-gray-400">Community information</p></div>
                  <div><p className="text-3xl font-black text-white">02</p><p className="mt-2 text-sm text-gray-400">Business visibility</p></div>
                  <div><p className="text-3xl font-black text-white">03</p><p className="mt-2 text-sm text-gray-400">Local opportunities</p></div>
                </div>
              </div>
            </section>
          )}

          <section id="updates" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">YOUR COMMUNITY. YOUR MARKET.</p>
                <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{selectedSection?.title ?? "Explore the Hub"}</h1>
                <p className="mt-5 leading-8 text-gray-600">{selectedSection?.description ?? "Discover information relevant to traders, technicians, customers, business owners, professionals and visitors to Computer Village."}</p>
              </div>
              {selectedSection && <Link href="/computer-village" className="text-sm font-bold text-[#008F83] hover:underline">View all categories →</Link>}
            </div>

            {error && <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">Community updates are temporarily unavailable. Please try again later.</div>}
            {!error && posts.length === 0 && <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-[#F8FAFA] px-6 py-12 text-center"><p className="text-lg font-bold">The Hub is getting ready.</p><p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-gray-500">There are no published community updates yet. Verified news, events and opportunities will appear here when they are approved for publication.</p></div>}
          </section>

          <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-8">
            <div className="space-y-16">
              {visibleSections.map((section) => {
                const sectionPosts = posts.filter((post) => post.content_type === section.type);
                return (
                  <section key={section.type} id={section.anchor}>
                    <div className="flex flex-col justify-between gap-3 border-b border-gray-200 pb-5 sm:flex-row sm:items-end">
                      <div>
                        <p className="text-xs font-bold tracking-[0.18em] text-[#009E92]">COMPUTER VILLAGE HUB</p>
                        <Link href={categoryUrl(section.slug)} className="group inline-flex items-center gap-2">
                          <h2 className="mt-2 text-2xl font-black tracking-tight transition group-hover:text-[#008F83] sm:text-3xl">{section.title}</h2>
                          <span aria-hidden="true" className="mt-2 text-xl text-[#00A99B] transition group-hover:translate-x-1">→</span>
                        </Link>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-gray-500">{section.description}</p>
                      </div>
                      <Link href={categoryUrl(section.slug)} className="text-xs font-bold text-[#008F83] hover:underline">{sectionPosts.length} {sectionPosts.length === 1 ? "update" : "updates"} · Explore →</Link>
                    </div>
                    {sectionPosts.length > 0 ? (
                      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{sectionPosts.map((post) => <PostCard key={post.id} post={post} />)}</div>
                    ) : (
                      <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl bg-[#F8FAFA] px-5 py-6 sm:flex-row sm:items-center">
                        <p className="text-sm text-gray-500">No {section.title.toLowerCase()} have been published yet. Check back for verified updates.</p>
                        <Link href={categoryUrl(section.slug)} className="shrink-0 text-sm font-bold text-[#008F83] hover:underline">Explore category →</Link>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </section>
        </>
      )}

      <section id="submit-update" className="bg-[#F2F8F7] px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">COMMUNITY PARTICIPATION</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Have something useful to share?</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-600">Send us a news tip, market update, event, promotion, job vacancy or community announcement. Our team will review it before anything appears publicly.</p>
          <p className="mt-4 text-sm font-semibold text-gray-500">Your contact details are for verification and will not appear on the public Hub.</p>
        </div>
        <HubSubmissionForm />
      </section>

      <footer className="bg-[#080C0E] px-6 py-9 text-gray-400">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><p className="font-bold text-white">CHAMPGLAD<span className="text-[#00B3A4]">TECH</span></p><p className="mt-2 text-xs">Computer Village Community Hub · Ikeja, Lagos</p></div>
          <Link href="/" className="text-sm font-semibold transition hover:text-[#45D8CA]">Back to ChampgladTech →</Link>
        </div>
        <div className="mx-auto mt-7 max-w-7xl border-t border-white/10 pt-5 text-xs">© 2026 Champglad ICT Services Limited. All rights reserved.</div>
      </footer>
    </main>
  );
}
