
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
    <main className="min-h-screen overflow-x-hidden bg-[#F6F8F7] text-[#172321]">
      {/* Announcement */}
      <div className="bg-[#101817] px-4 py-2 text-center text-xs font-medium tracking-wide text-gray-300">
        Your trusted partner for ICT solutions and digital services.
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E6ECE9] bg-[#F6F8F7]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6 lg:px-8">
          <Link
            href="/#home"
            className="flex shrink-0 items-center gap-2"
            aria-label="ChampgladTech home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#009E92] text-lg font-black text-white">
              C
            </span>
            <span className="text-base font-extrabold tracking-tight sm:text-lg">
              CHAMPGLAD<span className="text-[#009E92]">TECH</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-5 text-sm font-medium text-[#596762] xl:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="whitespace-nowrap transition-colors hover:text-[#009E92]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/#contact"
            className="hidden shrink-0 rounded-lg bg-[#009E92] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007F76] xl:inline-flex"
          >
            Contact Us <span aria-hidden="true">↗</span>
          </Link>

          {/* Mobile and tablet navigation */}
          <details className="group relative xl:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#172321] transition hover:bg-[#EAF1EE] [&::-webkit-details-marker]:hidden">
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

            <nav className="absolute right-0 top-full mt-3 w-72 max-w-[calc(100vw-2.5rem)] border border-[#E3EAE7] bg-white p-3 shadow-xl">
              <div className="flex flex-col">
                {navigationLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="border-b border-[#F0F3F1] px-4 py-3 text-sm font-medium text-[#46534E] transition hover:bg-[#F0F7F5] hover:text-[#009E92]"
                  >
                    {link.label}
                  </Link>
                ))}

                <Link
                  href="/#contact"
                  className="mt-3 rounded-lg bg-[#009E92] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#007F76]"
                >
                  Contact Us ↗
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative isolate overflow-hidden bg-[#101817] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-[#009E92]/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-64 left-1/4 -z-10 h-[30rem] w-[30rem] rounded-full bg-[#009E92]/10 blur-[100px]"
        />

        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <div className="mb-8 inline-flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#55D9CC]">
              <span className="h-2 w-2 rounded-full bg-[#35C7B8]" />
              TECHNOLOGY. ENGINEERING. INNOVATION.
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
              Technology that
              <span className="block text-[#35C7B8]">
                moves business
              </span>
              forward.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 sm:text-lg">
              From technology procurement and advanced hardware engineering
              to software development and IT consulting, we deliver practical
              technology solutions for individuals and organizations.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/#shop"
                className="inline-flex items-center gap-2 rounded-lg bg-[#009E92] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#007F76]"
              >
                Explore Products <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/#corporate"
                className="inline-flex items-center rounded-lg border border-white/25 px-6 py-4 text-sm font-bold text-white transition hover:border-[#35C7B8] hover:text-[#55D9CC]"
              >
                Corporate Solutions
              </Link>
            </div>
          </div>

          {/* Open editorial-style hero panel */}
          <div className="relative lg:pl-8">
            <p className="text-xs font-bold tracking-[0.25em] text-[#55D9CC]">
              ONE TECHNOLOGY PARTNER
            </p>

            <h2 className="mt-5 max-w-lg text-3xl font-bold leading-tight sm:text-4xl">
              Everything your technology needs in one place.
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-400">
              Bringing products, technical expertise and digital innovation
              together to help people and businesses move forward.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-x-6">
              {["Supply", "Engineering", "Software", "IT Consulting"].map(
                (item, index) => (
                  <div
                    key={item}
                    className="border-t border-white/15 py-5"
                  >
                    <span className="text-xs font-bold text-[#55D9CC]">
                      0{index + 1}
                    </span>
                    <p className="mt-2 text-base font-semibold text-white">
                      {item}
                    </p>
                  </div>
                )
              )}
            </div>

            <p className="mt-7 text-[10px] font-semibold tracking-[0.25em] text-gray-500">
              CHAMPGLAD ICT SERVICES LIMITED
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
            <p className="text-xs font-bold tracking-[0.2em] text-[#008F84]">
              OUR CAPABILITIES
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              Technology expertise across four divisions.
            </h2>
          </div>

          <p className="max-w-md leading-7 text-[#687570]">
            We combine technical expertise, product sourcing and digital
            capabilities to help customers solve real technology challenges.
          </p>
        </div>

        {/* Service rows instead of four large cards */}
        <div className="mt-12 border-t border-[#DCE5E1]">
          {divisions.map((division) => (
            <Link
              key={division.number}
              href={`/services/${division.slug}`}
              aria-label={`Explore ${division.title}`}
              className="group grid gap-4 border-b border-[#DCE5E1] py-7 transition-colors hover:bg-white/60 sm:grid-cols-[70px_1fr_auto] sm:items-center sm:gap-6 sm:px-4"
            >
              <span className="text-2xl font-black text-[#009E92]">
                {division.number}
              </span>

              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#84918B]">
                  {division.tag}
                </p>

                <h3 className="mt-2 text-xl font-bold tracking-tight transition-colors group-hover:text-[#008F84] sm:text-2xl">
                  {division.title}
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-7 text-[#687570]">
                  {division.description}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#008F84] transition-all group-hover:gap-4">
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
            <p className="text-xs font-bold tracking-[0.2em] text-[#008F84]">
              BUSINESS & INSTITUTIONAL SERVICES
            </p>

            <h2 className="mt-4 max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Your technology procurement and maintenance partner.
            </h2>

            <p className="mt-6 max-w-xl leading-8 text-[#687570]">
              We welcome enquiries from businesses, institutions and
              organizations seeking computer supply, equipment maintenance,
              IT support and tailored digital solutions.
            </p>

            <Link
              href="/#contact"
              className="mt-9 inline-flex items-center gap-3 rounded-lg bg-[#101817] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#008F84]"
            >
              Discuss a business requirement
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* One intentional feature panel */}
          <div className="bg-[#101817] p-7 text-white sm:p-10">
            <p className="text-xs font-bold tracking-[0.2em] text-[#55D9CC]">
              PROCUREMENT & SUPPORT
            </p>

            <h3 className="mt-4 text-2xl font-bold">
              Business technology services
            </h3>

            <div className="mt-7">
              {corporateServices.map((item, index) => (
                <div
                  key={item}
                  className="flex items-start gap-4 border-t border-white/10 py-5"
                >
                  <span className="mt-0.5 text-sm font-bold text-[#55D9CC]">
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
        className="border-y border-[#E3EAE7] bg-[#EEF3F1] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#008F84]">
            ABOUT CHAMPGLADTECH
          </p>

          <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
            Practical technology. Professional service. Real solutions.
          </h2>

          <p className="mt-6 text-base leading-8 text-[#687570]">
            Champglad ICT Services Limited is a Nigerian technology services
            company focused on ICT supply, hardware engineering, software
            solutions and technology consulting.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="bg-[#101817] py-20 text-white sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#55D9CC]">
              LET&apos;S WORK TOGETHER
            </p>

            <h2 className="mt-5 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
              Have a technology requirement?
            </h2>

            <p className="mt-6 max-w-lg leading-8 text-gray-400">
              Contact our team to discuss a product enquiry, repair,
              procurement requirement or digital project.
            </p>
          </div>

          {/* Contact information without nested card styling */}
          <div className="border-t border-white/15 pt-7 sm:border-t-0 sm:pt-0 lg:pl-12">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#55D9CC]">
                VISIT OUR OFFICE
              </p>

              <address className="mt-4 not-italic text-base leading-8 text-gray-300">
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
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#55D9CC] hover:underline"
              >
                Find our location <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="mt-9 border-t border-white/15 pt-7">
              <p className="text-xs font-bold tracking-[0.18em] text-[#55D9CC]">
                BUSINESS ENQUIRIES
              </p>

              <p className="mt-4 max-w-md text-sm leading-7 text-gray-400">
                Contact us to request our official business email and
                telephone details.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080C0E] px-5 py-8 text-gray-400 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-sm sm:flex-row sm:items-center">
          <p>
            © 2026 Champglad ICT Services Limited. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <p className="text-xs tracking-wide">
              TECHNOLOGY · ENGINEERING · INNOVATION
            </p>

            <Link
              href="/login"
              className="text-xs font-semibold text-gray-500 transition hover:text-[#55D9CC]"
            >
              Staff Portal →
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
