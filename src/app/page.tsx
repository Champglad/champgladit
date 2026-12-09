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

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-[#0B0F12]">
      {/* Announcement bar */}
      <div className="bg-[#0B0F12] px-5 py-2.5 text-center text-xs tracking-wide text-white">
        Your trusted partner for ICT solutions and digital services.
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link href="/#home" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B3A4] text-lg font-black text-white">
              C
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              CHAMPGLAD<span className="text-[#00B3A4]">TECH</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 lg:flex">
            <Link href="/#home" className="transition hover:text-[#00B3A4]">Home</Link>
            <Link href="/#divisions" className="transition hover:text-[#00B3A4]">What We Do</Link>
            <Link href="/#shop" className="transition hover:text-[#00B3A4]">Shop</Link>
            <Link href="/#corporate" className="transition hover:text-[#00B3A4]">Corporate</Link>
            <Link href="/#about" className="transition hover:text-[#00B3A4]">About</Link>
          </nav>

          <Link
            href="/#contact"
            className="rounded-lg bg-[#00B3A4] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#009688]"
          >
            Contact Us <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden bg-[#0B0F12]">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#00B3A4]/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-[#00B3A4]/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#00B3A4]/40 bg-[#00B3A4]/10 px-4 py-2 text-xs font-semibold tracking-widest text-[#45D8CA]">
              <span className="h-2 w-2 rounded-full bg-[#00B3A4]" />
              TECHNOLOGY. ENGINEERING. INNOVATION.
            </div>

            <h1 className="max-w-none text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-6xl">
              Technology that
              <span className="block text-[#00B3A4]">moves business</span>
              forward.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 sm:text-lg">
              From technology procurement and advanced hardware engineering
              to software development and IT consulting, we deliver practical
              technology solutions for individuals and organizations.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/#shop"
                className="rounded-lg bg-[#00B3A4] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#009688]"
              >
                Explore Products <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/#corporate"
                className="rounded-lg border border-white/30 px-7 py-4 text-sm font-bold text-white transition hover:border-[#00B3A4] hover:text-[#45D8CA]"
              >
                Corporate Solutions
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl backdrop-blur">
              <div className="rounded-2xl border border-white/10 bg-[#11191C] p-8 sm:p-10">
                <p className="text-xs font-bold tracking-[0.25em] text-[#45D8CA]">
                  ONE TECHNOLOGY PARTNER
                </p>
                <h2 className="mt-5 text-3xl font-bold leading-tight text-white sm:text-4xl">
                  Everything your technology needs in one place.
                </h2>

                <div className="mt-10 grid grid-cols-2 gap-3">
                  {["Supply", "Engineering", "Software", "IT Consulting"].map(
                    (item, index) => (
                      <div
                        key={item}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <span className="text-xs font-bold text-[#45D8CA]">
                          0{index + 1}
                        </span>
                        <p className="mt-3 text-sm font-semibold text-white">
                          {item}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs tracking-widest text-gray-500">
              CHAMPGLAD ICT SERVICES LIMITED
            </p>
          </div>
        </div>
      </section>

      {/* Divisions */}
      <section
        id="divisions"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
            OUR CAPABILITIES
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Technology expertise across four divisions.
          </h2>
          <p className="mt-5 leading-8 text-gray-600">
            We combine technical expertise, product sourcing and digital
            capabilities to help customers solve real technology challenges.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {divisions.map((division) => (
            <Link
              key={division.number}
              href={`/services/${division.slug}`}
              aria-label={`Explore ${division.title}`}
              className="group block rounded-2xl border border-gray-200 p-8 transition duration-300 hover:-translate-y-1 hover:border-[#00B3A4] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B3A4] focus-visible:ring-offset-4"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-3xl font-black text-[#00B3A4]">
                  {division.number}
                </span>
                <span className="text-right text-xs font-bold tracking-widest text-gray-400">
                  {division.tag}
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold">{division.title}</h3>
              <p className="mt-4 min-h-20 leading-7 text-gray-600">
                {division.description}
              </p>
              <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#009E92] transition-all group-hover:gap-3">
                Explore service <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Product Catalogue */}
      <ProductCatalogue />

      {/* Corporate */}
      <section id="corporate" className="bg-white py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
              BUSINESS & INSTITUTIONAL SERVICES
            </p>
            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Your technology procurement and maintenance partner.
            </h2>
            <p className="mt-6 leading-8 text-gray-600">
              We welcome enquiries from businesses, institutions and
              organizations seeking computer supply, equipment maintenance,
              IT support and tailored digital solutions.
            </p>
            <Link
              href="/#contact"
              className="mt-9 inline-flex rounded-lg bg-[#0B0F12] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#00A99B]"
            >
              Discuss a business requirement →
            </Link>
          </div>

          <div className="rounded-3xl bg-[#0B0F12] p-8 text-white sm:p-10">
            <p className="text-xs font-bold tracking-widest text-[#45D8CA]">
              PROCUREMENT & SUPPORT
            </p>
            <div className="mt-8 space-y-6">
              {[
                "Bulk laptop and computer procurement",
                "Hardware maintenance and repairs",
                "IT infrastructure support",
                "Custom software development",
                "Product sourcing and quotations",
              ].map((item) => (
                <div
                  key={item}
                  className="flex gap-4 border-b border-white/10 pb-5"
                >
                  <span className="font-bold text-[#45D8CA]">✓</span>
                  <p className="text-sm font-medium text-gray-200">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="border-y border-gray-100 bg-[#F8FAFA] py-20"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
            ABOUT CHAMPGLADTECH
          </p>
          <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
            Practical technology. Professional service. Real solutions.
          </h2>
          <p className="mt-6 leading-8 text-gray-600">
            Champglad ICT Services Limited is a Nigerian technology services
            company focused on ICT supply, hardware engineering, software
            solutions and technology consulting.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-[#0B0F12] py-24 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#45D8CA]">
              LET&apos;S WORK TOGETHER
            </p>
            <h2 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Have a technology requirement?
            </h2>
            <p className="mt-6 max-w-lg leading-8 text-gray-400">
              Contact our team to discuss a product enquiry, repair,
              procurement requirement or digital project.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8">
            <p className="text-sm font-bold text-[#45D8CA]">VISIT OUR OFFICE</p>
            <p className="mt-3 leading-7 text-gray-300">
              8 Ola Ayeni Street,
              <br />
              Computer Village, Ikeja,
              <br />
              Lagos, Nigeria.
            </p>
            <div className="my-7 border-t border-white/10" />
            <p className="text-sm font-bold text-[#45D8CA]">
              BUSINESS ENQUIRIES
            </p>
            <p className="mt-3 text-sm leading-7 text-gray-300">
              Contact us to request our official business email and telephone
              details.
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=8+Ola+Ayeni+Street+Computer+Village+Ikeja+Lagos"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-block text-sm font-bold text-[#45D8CA] hover:underline"
            >
              Find our location →
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080C0E] px-6 py-8 text-gray-400">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm sm:flex-row sm:items-center">
          <p>© 2026 Champglad ICT Services Limited. All rights reserved.</p>
          <p className="text-xs tracking-wide">
            TECHNOLOGY · ENGINEERING · INNOVATION
          </p>
        </div>
      </footer>
    </main>
  );
}
