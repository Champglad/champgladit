
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import HubSubmissionForm from "@/components/HubSubmissionForm";

export const instant = false;

const sections = [
  {
    type: "news",
    slug: "newsroom",
    anchor: "news",
    title: "Newsroom",
    shortTitle: "News",
    description:
      "News and verified stories from Computer Village and the wider technology industry.",
  },
  {
    type: "market_update",
    slug: "market",
    anchor: "market",
    title: "Market Updates",
    shortTitle: "Market",
    description:
      "Important market developments, business announcements and industry updates.",
  },
  {
    type: "event",
    slug: "events",
    anchor: "events",
    title: "Events & Training",
    shortTitle: "Events",
    description:
      "Workshops, exhibitions, training programmes and technology events.",
  },
  {
    type: "deal",
    slug: "deals",
    anchor: "deals",
    title: "Deals & Promotions",
    shortTitle: "Deals",
    description:
      "Offers and promotions from participating Computer Village businesses.",
  },
  {
    type: "opportunity",
    slug: "opportunities",
    anchor: "opportunities",
    title: "Jobs & Opportunities",
    shortTitle: "Opportunities",
    description:
      "Job vacancies, internships and business opportunities.",
  },
  {
    type: "community_notice",
    slug: "community",
    anchor: "community",
    title: "Community Notices",
    shortTitle: "Community",
    description:
      "Announcements and useful information for the Computer Village community.",
  },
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

type HubMedia = {
  id: string;
  post_id: string;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  display_order: number;
  public_url: string;
};

type SearchParams = Promise<{
  category?: string | string[];
  post?: string | string[];
}>;

function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function date(value: string | null, withTime = false) {
  if (!value) return null;

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat(
    "en-NG",
    withTime
      ? {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }
      : {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
  ).format(parsed);
}

function categoryUrl(slug: string) {
  return `/computer-village?category=${encodeURIComponent(slug)}`;
}

function postUrl(slug: string) {
  return `/computer-village?post=${encodeURIComponent(slug)}`;
}

function addMediaToPost(
  mediaByPost: Map<string, HubMedia[]>,
  mediaItem: HubMedia
) {
  const existing = mediaByPost.get(mediaItem.post_id) ?? [];
  existing.push(mediaItem);
  mediaByPost.set(mediaItem.post_id, existing);
}

function MediaGallery({ media }: { media: HubMedia[] }) {
  if (media.length === 0) return null;

  return (
    <section className="mt-10 border-t border-[#e5ebe8] pt-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-[#172321]">
          Photos and videos
        </h2>
        <span className="text-xs text-[#73817c]">
          {media.length} {media.length === 1 ? "file" : "files"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {media.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-xl bg-[#e9efec]"
          >
            {item.media_type === "video" ? (
              <video
                src={item.public_url}
                controls
                preload="metadata"
                playsInline
                className="aspect-video w-full bg-black object-contain"
              >
                Your browser does not support video playback.
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.public_url}
                alt="Computer Village community update"
                loading="lazy"
                className="max-h-[560px] w-full object-contain"
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function PostMedia({
  post,
  media,
  featured = false,
}: {
  post: HubPost;
  media: HubMedia[];
  featured?: boolean;
}) {
  const firstImage = media.find((item) => item.media_type === "image");
  const firstVideo = media.find((item) => item.media_type === "video");
  const previewMedia = firstImage ?? firstVideo;

  if (!previewMedia) {
    return (
      <div
        className={`flex items-center justify-center bg-[#eaf2ef] ${
          featured ? "aspect-[16/9]" : "aspect-[16/10]"
        }`}
      >
        <div className="px-5 text-center">
          <span className="text-3xl font-black tracking-tight text-[#a3b8af]">
            CV
          </span>
          <p className="mt-2 text-[10px] font-bold tracking-[0.2em] text-[#81958b]">
            COMPUTER VILLAGE
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#eaf0ed] ${
        featured ? "aspect-[16/9]" : "aspect-[16/10]"
      }`}
    >
      {previewMedia.media_type === "video" ? (
        <video
          src={previewMedia.public_url}
          preload="metadata"
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewMedia.public_url}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      )}

      {previewMedia.media_type === "video" && (
        <span className="absolute bottom-3 left-3 rounded-md bg-black/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
          Video
        </span>
      )}

      {media.length > 1 && (
        <span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-3 py-1.5 text-[10px] font-bold text-white">
          +{media.length - 1} more
        </span>
      )}
    </div>
  );
}

function PostCard({
  post,
  media,
  featured = false,
}: {
  post: HubPost;
  media: HubMedia[];
  featured?: boolean;
}) {
  const category = sections.find(
    (item) => item.type === post.content_type
  );

  return (
    <Link
      href={postUrl(post.slug)}
      className={`group block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009e92] focus-visible:ring-offset-4 ${
        featured ? "" : "border-b border-[#e2e9e5] pb-6"
      }`}
    >
      <div className="overflow-hidden rounded-xl">
        <PostMedia post={post} media={media} featured={featured} />
      </div>

      <div className={featured ? "pt-5" : "pt-4"}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#008f83]">
            {post.category || category?.shortTitle || "Community"}
          </span>
          {category && (
            <span className="text-[10px] font-medium text-[#84918b]">
              {category.title}
            </span>
          )}
        </div>

        <h3
          className={`mt-2 font-extrabold leading-snug tracking-tight text-[#172321] transition group-hover:text-[#008f83] ${
            featured
              ? "text-2xl sm:text-3xl lg:text-[2.1rem]"
              : "text-lg"
          }`}
        >
          {post.title}
        </h3>

        {post.excerpt && (
          <p
            className={`mt-3 leading-7 text-[#64716b] ${
              featured ? "text-sm sm:text-base" : "line-clamp-3 text-sm"
            }`}
          >
            {post.excerpt}
          </p>
        )}

        {post.venue_name && (
          <p className="mt-3 text-xs text-[#74817b]">
            Venue: {post.venue_name}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-[#89958f]">
            {post.content_type === "event" && post.starts_at
              ? `Event: ${date(post.starts_at)}`
              : date(post.published_at) ?? "Recently published"}
          </span>

          <span className="text-xs font-bold text-[#008f83]">
            Read story →
          </span>
        </div>
      </div>
    </Link>
  );
}

function ArticleInfo({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (!value) return null;

  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#87948e]">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-[#34433d]">{value}</p>
    </div>
  );
}

export default async function ComputerVillagePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const categorySlug = param(params.category);
  const postSlug = param(params.post);

  const selectedSection = sections.find(
    (item) => item.slug === categorySlug
  );

  const supabase = await createClient();
  const admin = createAdminClient();

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("hub_posts")
    .select(
      "id, title, slug, excerpt, body, content_type, category, published_at, expires_at, source_name, source_url, organizer_name, business_name, venue_name, venue_address, starts_at, ends_at, registration_url, offer_details, offer_url"
    )
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", now)
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error(
      "Computer Village Hub loading error:",
      error.message
    );
  }

  const posts: HubPost[] = (data ?? []).filter(
    (post) =>
      !post.expires_at ||
      new Date(post.expires_at) > new Date()
  );

  // Preserve media from both direct admin publications and approved visitor submissions.
  const mediaByPost = new Map<string, HubMedia[]>();

  if (posts.length > 0) {
    const postIds = posts.map((post) => post.id);

    // 1. Direct administrator-published media.
    const { data: adminMediaRows, error: adminMediaError } = await admin
      .from("hub_post_media")
      .select(
        "id, post_id, media_type, mime_type, file_size, display_order, storage_path"
      )
      .in("post_id", postIds)
      .eq("storage_bucket", "hub-published-media")
      .order("display_order", { ascending: true });

    if (adminMediaError) {
      console.error(
        "Computer Village admin media loading error:",
        adminMediaError.message
      );
    } else {
      for (const item of adminMediaRows ?? []) {
        const { data: publicUrlData } = admin.storage
          .from("hub-published-media")
          .getPublicUrl(item.storage_path);

        const mediaItem: HubMedia = {
          id: item.id,
          post_id: item.post_id,
          media_type: item.media_type as "image" | "video",
          mime_type: item.mime_type,
          file_size: Number(item.file_size),
          display_order: item.display_order,
          public_url: publicUrlData.publicUrl,
        };

        addMediaToPost(mediaByPost, mediaItem);
      }
    }

    // 2. Approved media originating from visitor submissions.
    const { data: visitorMediaRows, error: visitorMediaError } =
      await admin
        .from("hub_submission_media")
        .select(
          "id, post_id, media_type, mime_type, file_size, display_order, storage_path"
        )
        .in("post_id", postIds)
        .eq("status", "approved")
        .eq("storage_bucket", "hub-published-media")
        .order("display_order", { ascending: true });

    if (visitorMediaError) {
      console.error(
        "Computer Village visitor media loading error:",
        visitorMediaError.message
      );
    } else {
      for (const item of visitorMediaRows ?? []) {
        if (!item.post_id) continue;

        const { data: publicUrlData } = admin.storage
          .from("hub-published-media")
          .getPublicUrl(item.storage_path);

        const mediaItem: HubMedia = {
          id: item.id,
          post_id: item.post_id,
          media_type: item.media_type as "image" | "video",
          mime_type: item.mime_type,
          file_size: Number(item.file_size),
          display_order: item.display_order,
          public_url: publicUrlData.publicUrl,
        };

        addMediaToPost(mediaByPost, mediaItem);
      }
    }

    // Preserve display ordering across both media sources.
    for (const [postId, items] of mediaByPost.entries()) {
      mediaByPost.set(
        postId,
        items.sort(
          (a, b) =>
            a.display_order - b.display_order ||
            a.id.localeCompare(b.id)
        )
      );
    }
  }

  const selectedPost = postSlug
    ? posts.find((post) => post.slug === postSlug)
    : undefined;

  const selectedPostMedia = selectedPost
    ? mediaByPost.get(selectedPost.id) ?? []
    : [];

  const visibleSections = selectedSection
    ? [selectedSection]
    : sections;

  const featuredPost = !selectedSection && !selectedPost
    ? posts.find((post) => post.content_type === "news") ?? posts[0]
    : undefined;

  const latestPosts = featuredPost
    ? posts.filter((post) => post.id !== featuredPost.id).slice(0, 4)
    : [];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f7f9f7] text-[#172321]">
      {/* Brand strip */}
      <div className="bg-[#101a18] px-4 py-2 text-center text-[9px] font-bold tracking-[0.19em] text-[#b8cbc3] sm:text-[10px]">
        CHAMPGLADTECH PRESENTS
        <span className="mx-2 text-[#00b3a4]">·</span>
        COMPUTER VILLAGE COMMUNITY HUB
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#e3eae6] bg-[#f7f9f7]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/computer-village"
            className="shrink-0"
            aria-label="Computer Village Hub home"
          >
            <span className="block text-lg font-black tracking-tight text-[#15221e]">
              CHAMPGLAD<span className="text-[#009e92]">TECH</span>
            </span>
            <span className="block text-[9px] font-bold tracking-[0.17em] text-[#74817b]">
              COMPUTER VILLAGE HUB
            </span>
          </Link>

          <Link
            href="/"
            className="shrink-0 rounded-lg border border-[#dce5e0] px-3 py-2 text-[10px] font-bold text-[#42524b] transition hover:border-[#009e92] hover:text-[#008f83] sm:px-4 sm:text-xs"
          >
            Main Website
          </Link>
        </div>

        <nav
          aria-label="Computer Village Hub categories"
          className="border-t border-[#e9eeeb]"
        >
          <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 lg:px-8">
            <Link
              href="/computer-village"
              className={`shrink-0 text-xs font-bold transition ${
                !selectedSection && !selectedPost
                  ? "text-[#008f83]"
                  : "text-[#68756f] hover:text-[#008f83]"
              }`}
            >
              Latest
            </Link>

            {sections.map((section) => (
              <Link
                key={section.slug}
                href={categoryUrl(section.slug)}
                className={`shrink-0 text-xs font-semibold transition ${
                  selectedSection?.slug === section.slug
                    ? "text-[#008f83]"
                    : "text-[#68756f] hover:text-[#008f83]"
                }`}
              >
                {section.shortTitle}
              </Link>
            ))}

            <a
              href="#submit-update"
              className="shrink-0 text-xs font-semibold text-[#68756f] transition hover:text-[#008f83]"
            >
              Submit an update
            </a>
          </div>
        </nav>
      </header>

      {selectedPost ? (
        /* Article view */
        <article className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
          <Link
            href="/computer-village"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#008f83] transition hover:gap-3"
          >
            ← Back to Hub
          </Link>

          <div className="mt-9">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008f83]">
              {sections.find(
                (item) => item.type === selectedPost.content_type
              )?.title ?? "COMPUTER VILLAGE HUB"}
            </p>

            {selectedPost.category && (
              <span className="mt-4 inline-flex rounded-md bg-[#e7f3ee] px-3 py-1.5 text-[10px] font-bold text-[#008f83]">
                {selectedPost.category}
              </span>
            )}

            <h1 className="mt-5 break-words text-3xl font-black leading-[1.13] tracking-tight text-[#172321] sm:text-5xl">
              {selectedPost.title}
            </h1>

            {selectedPost.excerpt && (
              <p className="mt-6 text-base leading-8 text-[#64716b] sm:text-xl sm:leading-9">
                {selectedPost.excerpt}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-y border-[#e3eae6] py-5 text-xs text-[#6d7a74]">
              <span>
                Published: {date(selectedPost.published_at) ?? "—"}
              </span>

              {selectedPost.source_name && (
                <span>Source: {selectedPost.source_name}</span>
              )}

              {selectedPost.organizer_name && (
                <span>Organizer: {selectedPost.organizer_name}</span>
              )}

              {selectedPost.business_name && (
                <span>Business: {selectedPost.business_name}</span>
              )}
            </div>

            <MediaGallery media={selectedPostMedia} />

            {selectedPost.content_type === "event" && (
              <section className="mt-9 border-y border-[#dce8e2] py-7">
                <h2 className="text-lg font-extrabold">
                  Event information
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <ArticleInfo
                    label="Starts"
                    value={date(selectedPost.starts_at, true)}
                  />
                  <ArticleInfo
                    label="Ends"
                    value={date(selectedPost.ends_at, true)}
                  />
                  <ArticleInfo
                    label="Organizer"
                    value={selectedPost.organizer_name}
                  />
                  <ArticleInfo
                    label="Venue"
                    value={selectedPost.venue_name}
                  />
                  <ArticleInfo
                    label="Address"
                    value={selectedPost.venue_address}
                  />
                </div>

                {selectedPost.registration_url && (
                  <a
                    href={selectedPost.registration_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#009e92] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007f76]"
                  >
                    Event registration ↗
                  </a>
                )}
              </section>
            )}

            {selectedPost.content_type === "deal" &&
              (selectedPost.offer_details || selectedPost.offer_url) && (
                <section className="mt-9 border-y border-[#dce8e2] py-7">
                  <h2 className="text-lg font-extrabold">
                    Offer information
                  </h2>

                  {selectedPost.offer_details && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#52615a]">
                      {selectedPost.offer_details}
                    </p>
                  )}

                  {selectedPost.offer_url && (
                    <a
                      href={selectedPost.offer_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#009e92] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007f76]"
                    >
                      View offer ↗
                    </a>
                  )}
                </section>
              )}

            <div className="mt-9 whitespace-pre-wrap break-words text-[15px] leading-[2] text-[#34433d] sm:text-base">
              {selectedPost.body}
            </div>

            {selectedPost.source_url && (
              <div className="mt-10 border-t border-[#e3eae6] pt-6 text-sm text-[#68756f]">
                Source:{" "}
                <a
                  href={selectedPost.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#008f83] underline underline-offset-4"
                >
                  {selectedPost.source_name || "View original source"} ↗
                </a>
              </div>
            )}
          </div>
        </article>
      ) : (
        <>
          {/* Homepage hero */}
          {!selectedSection && (
            <section className="relative overflow-hidden bg-[#101a18]">
              <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#009e92]/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-[#009e92]/10 blur-3xl" />

              <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-8">
                <div className="max-w-3xl">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#55d4c7]">
                    THE COMPUTER VILLAGE COMMUNITY
                  </p>

                  <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
                    The pulse of
                    <span className="block text-[#39c7b8]">
                      Computer Village.
                    </span>
                  </h1>

                  <p className="mt-6 max-w-2xl text-sm leading-8 text-[#c2d0ca] sm:text-lg">
                    News, market intelligence, events, business promotions,
                    jobs and opportunities from one of Africa&apos;s leading
                    technology markets.
                  </p>

                  <div className="mt-9 flex flex-wrap gap-3">
                    <a
                      href="#updates"
                      className="rounded-lg bg-[#009e92] px-6 py-3.5 text-xs font-extrabold text-white transition hover:bg-[#00b3a4] sm:text-sm"
                    >
                      Explore the latest updates
                    </a>

                    <Link
                      href="/"
                      className="rounded-lg border border-white/25 px-6 py-3.5 text-xs font-bold text-white transition hover:border-[#39c7b8] hover:text-[#55d4c7] sm:text-sm"
                    >
                      Visit ChampgladTech
                    </Link>
                  </div>
                </div>

                <div className="mt-14 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-7">
                  <div>
                    <p className="text-sm font-bold text-white">
                      Local news
                    </p>
                    <p className="mt-1 text-xs text-[#9eafa7]">
                      Verified community stories
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Market insight
                    </p>
                    <p className="mt-1 text-xs text-[#9eafa7]">
                      Business and industry updates
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Opportunities
                    </p>
                    <p className="mt-1 text-xs text-[#9eafa7]">
                      Jobs, events and promotions
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Latest updates introduction */}
          <section
            id="updates"
            className="mx-auto max-w-7xl scroll-mt-36 px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-8"
          >
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008f83]">
                  YOUR COMMUNITY. YOUR MARKET.
                </p>

                <h2 className="mt-3 text-3xl font-black tracking-tight text-[#172321] sm:text-4xl">
                  {selectedSection?.title ?? "Latest from the Hub"}
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#68756f] sm:text-base">
                  {selectedSection?.description ??
                    "Discover information relevant to traders, technicians, customers, business owners, professionals and visitors to Computer Village."}
                </p>
              </div>

              {selectedSection && (
                <Link
                  href="/computer-village"
                  className="shrink-0 text-xs font-bold text-[#008f83] hover:underline"
                >
                  ← All categories
                </Link>
              )}
            </div>

            {error && (
              <div className="mt-8 border-l-4 border-red-500 bg-red-50 px-5 py-4 text-sm text-red-700">
                Community updates are temporarily unavailable. Please try
                again later.
              </div>
            )}

            {!error && posts.length === 0 && (
              <div className="mt-10 border-y border-dashed border-[#cbd8d1] py-12 text-center">
                <p className="text-lg font-extrabold text-[#26362f]">
                  The Hub is getting ready.
                </p>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#718078]">
                  There are no published community updates yet. Verified news,
                  events and opportunities will appear here when they are
                  approved for publication.
                </p>
              </div>
            )}
          </section>

          {/* Lead story and latest headlines */}
          {!selectedSection && featuredPost && (
            <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:px-8">
              <div className="grid gap-9 border-b border-[#dfe7e2] pb-12 lg:grid-cols-[1.5fr_0.8fr] lg:gap-12">
                <div>
                  <div className="mb-5 flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[#009e92]" />
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#008f83]">
                      Lead story
                    </p>
                  </div>

                  <PostCard
                    post={featuredPost}
                    media={mediaByPost.get(featuredPost.id) ?? []}
                    featured
                  />
                </div>

                {latestPosts.length > 0 && (
                  <aside className="min-w-0">
                    <div className="mb-5 flex items-center justify-between border-b border-[#dfe7e2] pb-3">
                      <h2 className="text-sm font-extrabold tracking-tight">
                        More headlines
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#89958f]">
                        Latest
                      </span>
                    </div>

                    <div className="space-y-5">
                      {latestPosts.map((post, index) => {
                        const category = sections.find(
                          (item) => item.type === post.content_type
                        );

                        return (
                          <Link
                            key={post.id}
                            href={postUrl(post.slug)}
                            className="group flex gap-4 border-b border-[#e2e9e5] pb-5 last:border-0"
                          >
                            <span className="pt-0.5 text-xl font-black text-[#c4d2ca]">
                              0{index + 1}
                            </span>

                            <div className="min-w-0">
                              <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#008f83]">
                                {post.category ||
                                  category?.shortTitle ||
                                  "Community"}
                              </p>
                              <h3 className="mt-2 text-sm font-bold leading-6 text-[#25342e] transition group-hover:text-[#008f83]">
                                {post.title}
                              </h3>
                              <p className="mt-2 text-[10px] text-[#8a9690]">
                                {date(post.published_at) ?? "Recently"}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </aside>
                )}
              </div>
            </section>
          )}

          {/* Category sections */}
          <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-8">
            <div className="space-y-14">
              {visibleSections.map((section) => {
                const sectionPosts = posts.filter(
                  (post) => post.content_type === section.type
                );

                const displayedPosts =
                  !selectedSection && featuredPost
                    ? sectionPosts.filter(
                        (post) => post.id !== featuredPost.id
                      )
                    : sectionPosts;

                return (
                  <section
                    key={section.type}
                    id={section.anchor}
                    className="scroll-mt-36"
                  >
                    <div className="mb-7 flex flex-col justify-between gap-3 border-b border-[#dce5df] pb-4 sm:flex-row sm:items-end">
                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#008f83]">
                          COMPUTER VILLAGE HUB
                        </p>

                        <Link
                          href={categoryUrl(section.slug)}
                          className="group inline-flex items-center gap-3"
                        >
                          <h2 className="mt-2 text-2xl font-black tracking-tight text-[#172321] transition group-hover:text-[#008f83] sm:text-3xl">
                            {section.title}
                          </h2>
                          <span className="mt-2 text-xl text-[#009e92] transition group-hover:translate-x-1">
                            →
                          </span>
                        </Link>

                        <p className="mt-2 max-w-2xl text-xs leading-6 text-[#74817b] sm:text-sm">
                          {section.description}
                        </p>
                      </div>

                      <Link
                        href={categoryUrl(section.slug)}
                        className="shrink-0 text-[11px] font-bold text-[#008f83] hover:underline"
                      >
                        {sectionPosts.length}{" "}
                        {sectionPosts.length === 1 ? "update" : "updates"} ·
                        Explore
                      </Link>
                    </div>

                    {displayedPosts.length > 0 ? (
                      <div className="grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                        {displayedPosts
                          .slice(0, selectedSection ? 100 : 3)
                          .map((post) => (
                            <PostCard
                              key={post.id}
                              post={post}
                              media={mediaByPost.get(post.id) ?? []}
                            />
                          ))}
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-3 border-b border-[#e2e9e5] py-5 sm:flex-row sm:items-center">
                        <p className="text-xs leading-6 text-[#7b8881] sm:text-sm">
                          No {section.title.toLowerCase()} have been published
                          yet. Check back for verified updates.
                        </p>

                        <Link
                          href={categoryUrl(section.slug)}
                          className="shrink-0 text-xs font-bold text-[#008f83] hover:underline"
                        >
                          Explore category →
                        </Link>
                      </div>
                    )}

                    {!selectedSection && displayedPosts.length > 3 && (
                      <div className="mt-5">
                        <Link
                          href={categoryUrl(section.slug)}
                          className="text-xs font-bold text-[#008f83] hover:underline"
                        >
                          View all {section.title.toLowerCase()} →
                        </Link>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Community submission */}
      <section
        id="submit-update"
        className="scroll-mt-32 border-y border-[#dce7e1] bg-[#edf4f0] px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#008f83]">
            COMMUNITY PARTICIPATION
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-[#172321] sm:text-4xl">
            Have something useful to share?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#65736c] sm:text-base">
            Send us a news tip, market update, event, promotion, job vacancy or
            community announcement. Our team will review it before anything
            appears publicly.
          </p>

          <p className="mt-4 text-xs font-semibold text-[#7a8981]">
            Your contact details are for verification and will not appear on
            the public Hub.
          </p>
        </div>

        <HubSubmissionForm />
      </section>

      {/* Footer */}
      <footer className="bg-[#101a18] px-5 py-9 text-[#aab9b1] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-black tracking-tight text-white">
              CHAMPGLAD<span className="text-[#39c7b8]">TECH</span>
            </p>

            <p className="mt-2 text-[10px] text-[#91a39a]">
              Computer Village Community Hub · Ikeja, Lagos
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold">
            <Link
              href="/"
              className="transition hover:text-[#55d4c7]"
            >
              Main website
            </Link>
            <a
              href="#updates"
              className="transition hover:text-[#55d4c7]"
            >
              Latest updates
            </a>
            <a
              href="#submit-update"
              className="transition hover:text-[#55d4c7]"
            >
              Submit an update
            </a>
          </div>
        </div>

        <div className="mx-auto mt-7 max-w-7xl border-t border-white/10 pt-5 text-[10px] text-[#81938a]">
          © 2026 Champglad ICT Services Limited. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
