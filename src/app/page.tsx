
import Image from "next/image";
import Link from "next/link";
import ProductCatalogue from "@/components/ProductCatalogue";

const divisions = [
  {
    number: "01",
    title: "Technology Supply",
    description:
      "Laptops, smartphones, accessories, computer components and technology procurement for individuals and organizations.",
    tag: "SUPPLY & PROCUREMENT",
    slug: "technology-supply",
  },
  {
    number: "02",
    title: "Hardware Engineering",
    description:
      "Professional diagnostics, motherboard-level repairs, device servicing and ongoing IT maintenance.",
    tag: "REPAIR & MAINTENANCE",
    slug: "hardware-engineering",
  },
  {
    number: "03",
    title: "Software Solutions",
    description:
      "Websites, mobile applications and custom digital platforms designed around business needs.",
    tag: "SOFTWARE & DEVELOPMENT",
    slug: "software-solutions",
  },
  {
    number: "04",
    title: "IT Consulting & Security",
    description:
      "Technology advisory, IT infrastructure support and cybersecurity-focused solutions.",
    tag: "CONSULTING & CYBERSECURITY",
    slug: "it-consulting-security",
  },
];

const navigationLinks = [
  { label: "Home", href: "/#home" },
  { label: "What We Do", href: "/#divisions" },
  { label: "Shop", href: "/#shop" },
  { label: "Computer Village Hub", href: "/computer-village" },
  { label: "Corporate", href: "/#corporate" },
  { label: "About", href: "/#about" },
];

const corporateServices = [
  "Bulk laptop and computer procurement",
  "Hardware maintenance and repairs",
  "IT infrastructure support",
  "Custom software development",
  "Product sourcing and quotations",
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F9FA] text-[#172536]">
      {/* Announcement */}
      <div className="bg-[#0B2D5B] px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
        Your trusted connection to Computer Village.
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E1E7EB] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 sm:px-6 lg:px-8">
          <Link
            href="/#home"
            className="flex shrink-0 items-center"
            aria-label="IDEYCV home"
          >
            <Image
              src="/image/ideycv-logo.png"
              alt="IDEYCV — I Dey Computer Village"
              width={360}
              height={108}
              priority
              className="h-20 w-auto object-contain sm:h-24"
            />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-5 text-sm font-medium text-[#53616C] xl:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="whitespace-nowrap transition-colors hover:text-[#68B82E]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Contact Button */}
          <Link
            href="/#contact"
            className="hidden shrink-0 items-center gap-2 rounded-lg border border-[#68B82E] bg-[#68B82E] px-5 py-3 text-sm font-extrabold text-[#0B2D5B] shadow-sm transition hover:border-[#7BCB42] hover:bg-[#7BCB42] hover:shadow-md xl:inline-flex"
          >
            Contact Us <span aria-hidden="true">↗</span>
          </Link>

          {/* Mobile and tablet navigation */}
          <details className="group relative xl:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-[#DCE5D5] bg-[#F1F8EC] px-4 py-3 text-sm font-bold text-[#0B2D5B] transition hover:bg-[#E5F2DB] [&::-webkit-details-marker]:hidden">
              Menu
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 transition-transform group-open:rotate-180"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>

            <nav className="absolute right-0 top-full mt-3 w-72 max-w-[calc(100vw-2.5rem)] border border-[#E1E7EB] bg-white p-3 shadow-xl">
              <div className="flex flex-col">
                {navigationLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="border-b border-[#F0F3F5] px-4 py-3 text-sm font-medium text-[#53616C] transition hover:bg-[#F5F8FA] hover:text-[#0B2D5B]"
                  >
                    {link.label}
                  </Link>
                ))}

                <Link
                  href="/#contact"
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg border border-[#68B82E] bg-[#68B82E] px-4 py-3 text-center text-sm font-extrabold text-[#0B2D5B] transition hover:bg-[#7BCB42]"
                >
                  Contact Us <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative isolate overflow-hidden bg-[#0B2D5B] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-[#68B82E]/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-64 left-1/4 -z-10 h-[30rem] w-[30rem] rounded-full bg-[#68B82E]/10 blur-[100px]"
        />

        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <div className="mb-8 inline-flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#A5D77F]">
              <span className="h-2 w-2 rounded-full bg-[#68B82E]" />
              TECHNOLOGY. ENGINEERING. INNOVATION.
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
              Technology that
              <span className="block text-[#68B82E]">
                moves business
              </span>
              forward.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-200 sm:text-lg">
              From technology procurement and advanced hardware engineering
              to software development and IT consulting, we deliver practical
              technology solutions for individuals and organizations.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/#shop"
                className="inline-flex items-center gap-2 rounded-lg bg-[#68B82E] px-6 py-4 text-sm font-bold text-[#0B2D5B] transition hover:bg-[#7BCB42]"
              >
                Explore Products <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/#corporate"
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-4 text-sm font-bold text-white transition hover:border-[#68B82E] hover:text-[#A5D77F]"
              >
                Corporate Solutions
              </Link>
            </div>
          </div>

          {/* Hero information */}
          <div className="relative lg:pl-8">
            <p className="text-xs font-bold tracking-[0.25em] text-[#A5D77F]">
              ONE TECHNOLOGY PARTNER
            </p>

            <h2 className="mt-5 max-w-lg text-3xl font-bold leading-tight sm:text-4xl">
              Everything your technology needs in one place.
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#D0D9E3]">
              Bringing products, technical expertise and digital innovation
              together to help people and businesses move forward.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-x-6">
              {["Supply", "Engineering", "Software", "IT Consulting"].map(
                (item, index) => (
                  <div
                    key={item}
                    className="border-t border-white/20 py-5"
                  >
                    <span className="text-xs font-bold text-[#A5D77F]">
                      0{index + 1}
                    </span>
                    <p className="mt-2 text-base font-semibold text-white">
                      {item}
                    </p>
                  </div>
                )
              )}
            </div>

            <p className="mt-7 text-[10px] font-semibold tracking-[0.25em] text-[#AAB6C3]">
              POWERED BY CHAMPGLAD ICT SERVICES LIMITED
            </p>
          </div>
        </div>
      </section>

      {/* Divisions */}
      <section
        id="divisions"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#0B2D5B]">
              OUR CAPABILITIES
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              Technology expertise across four divisions.
            </h2>
          </div>

          <p className="max-w-md leading-7 text-[#687783]">
            We combine technical expertise, product sourcing and digital
            capabilities to help customers solve real technology challenges.
          </p>
        </div>

        <div className="mt-12 border-t border-[#E1E7EB]">
          {divisions.map((division) => (
            <Link
              key={division.number}
              href={`/services/${division.slug}`}
              aria-label={`Explore ${division.title}`}
              className="group grid gap-4 border-b border-[#E1E7EB] py-7 transition-colors hover:bg-white sm:grid-cols-[70px_1fr_auto] sm:items-center sm:gap-6 sm:px-4"
            >
              <span className="text-2xl font-black text-[#68B82E]">
                {division.number}
              </span>

              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#8F9AA1]">
                  {division.tag}
                </p>

                <h3 className="mt-2 text-xl font-bold tracking-tight transition-colors group-hover:text-[#0B2D5B] sm:text-2xl">
                  {division.title}
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-7 text-[#687783]">
                  {division.description}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B2D5B] transition-all group-hover:gap-4">
                Explore <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Product Catalogue */}
      <ProductCatalogue />

      {/* Corporate */}
      <section id="corporate" className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#0B2D5B]">
              BUSINESS & INSTITUTIONAL SERVICES
            </p>

            <h2 className="mt-4 max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Your technology procurement and maintenance partner.
            </h2>

            <p className="mt-6 max-w-xl leading-8 text-[#687783]">
              We welcome enquiries from businesses, institutions and
              organizations seeking computer supply, equipment maintenance,
              IT support and tailored digital solutions.
            </p>

            <Link
              href="/#contact"
              className="mt-9 inline-flex items-center gap-3 rounded-lg bg-[#0B2D5B] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#082247]"
            >
              Discuss a business requirement
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="bg-[#0B2D5B] p-7 text-white sm:p-10">
            <p className="text-xs font-bold tracking-[0.2em] text-[#A5D77F]">
              PROCUREMENT & SUPPORT
            </p>

            <h3 className="mt-4 text-2xl font-bold">
              Business technology services
            </h3>

            <div className="mt-7">
              {corporateServices.map((item, index) => (
                <div
                  key={item}
                  className="flex items-start gap-4 border-t border-white/15 py-5"
                >
                  <span className="mt-0.5 text-sm font-bold text-[#A5D77F]">
                    0{index + 1}
                  </span>
                  <p className="text-sm font-medium leading-6 text-gray-200">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="border-y border-[#E1E7EB] bg-[#F0F3F5] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#0B2D5B]">
            ABOUT IDEYCV
          </p>

          <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
            Practical technology. Professional service. Real solutions.
          </h2>

          <p className="mt-6 text-base leading-8 text-[#687783]">
            IDEYCV is a digital platform connecting people with businesses,
            technology products, services and opportunities in Computer
            Village, Ikeja, Lagos. Our goal is to make discovering the market
            and the people behind its businesses easier.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="bg-[#0B2D5B] py-20 text-white sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#A5D77F]">
              LET&apos;S WORK TOGETHER
            </p>

            <h2 className="mt-5 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
              Have a technology requirement?
            </h2>

            <p className="mt-6 max-w-lg leading-8 text-[#D0D9E3]">
              Contact our team to discuss a product enquiry, repair,
              procurement requirement or digital project.
            </p>
          </div>

          <div className="border-t border-white/20 pt-7 sm:border-t-0 sm:pt-0 lg:pl-12">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#A5D77F]">
                VISIT OUR OFFICE
              </p>

              <address className="mt-4 not-italic text-base leading-8 text-[#E1E7EB]">
                8 Ola Ayeni Street,
                <br />
                Computer Village, Ikeja,
                <br />
                Lagos, Nigeria.
              </address>

              <a
                href="https://www.google.com/maps/search/?api=1&query=8+Ola+Ayeni+Street+Computer+Village+Ikeja+Lagos"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#A5D77F] hover:underline"
              >
                Find our location <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="mt-9 border-t border-white/20 pt-7">
              <p className="text-xs font-bold tracking-[0.18em] text-[#A5D77F]">
                BUSINESS ENQUIRIES
              </p>

              <p className="mt-4 max-w-md text-sm leading-7 text-[#D0D9E3]">
                Contact us to request our official business email and
                telephone details.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#082247] px-5 py-8 text-[#C4CED8] sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-sm sm:flex-row sm:items-center">
          <p>
            © 2026 IDEYCV. All rights reserved. Operated by Champglad ICT Services Limited.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <p className="text-xs tracking-wide text-[#AAB6C3]">
              TECHNOLOGY · ENGINEERING · INNOVATION
            </p>

            <Link
              href="/login"
              className="text-xs font-semibold text-[#C4CED8] transition hover:text-[#A5D77F]"
            >
              Staff Portal →
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
