
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const services = {
  "technology-supply": {
    number: "01",
    title: "Technology Supply",
    tag: "SUPPLY & PROCUREMENT",
    intro:
      "Technology products and sourcing support for individuals, businesses and institutions.",
    description:
      "We help customers source laptops, smartphones, computer accessories, components and other ICT equipment. Product availability and final specifications are confirmed before an order is completed.",
    offerings: [
      "Laptops, desktops and computer systems",
      "Smartphones, tablets and selected devices",
      "Computer accessories and peripherals",
      "Laptop components and replacement parts",
      "Product sourcing for business and institutional needs",
    ],
    action: "Browse available products",
    href: "/#shop",
  },
  "hardware-engineering": {
    number: "02",
    title: "Hardware Engineering",
    tag: "REPAIR & MAINTENANCE",
    intro:
      "Device diagnostics, hardware repairs and maintenance support.",
    description:
      "We provide hardware troubleshooting and repair services for supported laptops and other devices. Each repair begins with an assessment; the fault, repair options, estimated cost and expected turnaround should be discussed before work proceeds.",
    offerings: [
      "Laptop and desktop diagnostics",
      "Motherboard-level fault diagnosis and repair",
      "Charging, power and startup fault investigation",
      "Laptop screen, keyboard, battery and component replacement",
      "Device servicing and preventive maintenance",
    ],
    action: "Make a repair enquiry",
    href: "/#contact",
  },
  "software-solutions": {
    number: "03",
    title: "Software Solutions",
    tag: "SOFTWARE & DEVELOPMENT",
    intro:
      "Websites, mobile applications and custom digital platforms designed around practical business needs.",
    description:
      "We work on digital products and software solutions, from business websites to application development. Project scope, deliverables, timelines and costs are agreed before development begins.",
    offerings: [
      "Business websites and web applications",
      "Mobile application development",
      "Custom business platforms and workflow tools",
      "Database and backend integration",
      "Software maintenance and technical support",
    ],
    action: "Discuss a software project",
    href: "/#contact",
  },
  "it-consulting-security": {
    number: "04",
    title: "IT Consulting & Security",
    tag: "CONSULTING & CYBERSECURITY",
    intro:
      "Practical IT guidance, infrastructure support and security-conscious technology planning.",
    description:
      "We help individuals and organizations assess technology needs, plan improvements and address IT support challenges. Security work is scoped to the systems, permissions and requirements agreed with the client.",
    offerings: [
      "IT needs assessment and technology advisory",
      "Computer setup and infrastructure support",
      "Network and device troubleshooting",
      "Basic security hygiene and risk awareness",
      "Technology maintenance planning",
    ],
    action: "Discuss your IT requirements",
    href: "/#contact",
  },
} as const;

type ServiceSlug = keyof typeof services;

export function generateStaticParams() {
  return Object.keys(services).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!Object.hasOwn(services, slug)) return {};
  const service = services[slug as ServiceSlug];

  return {
    title: `${service.title} | IDEYCV`,
    description: service.intro,
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!Object.hasOwn(services, slug)) notFound();

  const service = services[slug as ServiceSlug];

  return (
    <main className="min-h-screen bg-white text-[#0B0F12]">
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link
            href="/#home"
            className="flex items-center gap-2"
            aria-label="IDEYCV home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B3A4] text-lg font-black text-white">
              I
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              IDEY<span className="text-[#00B3A4]">CV</span>
            </span>
          </Link>

          <Link
            href="/#contact"
            className="rounded-lg bg-[#00B3A4] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#009688]"
          >
            Contact Us ↗
          </Link>
        </div>
      </header>

      <section className="bg-[#0B0F12] px-6 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/#divisions"
            className="text-sm font-semibold text-[#45D8CA] hover:underline"
          >
            ← All services
          </Link>

          <p className="mt-12 text-sm font-bold tracking-[0.2em] text-[#45D8CA]">
            {service.number} · {service.tag}
          </p>

          <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            {service.title}
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-gray-300">
            {service.intro}
          </p>

          <Link
            href={service.href}
            className="mt-10 inline-flex rounded-lg bg-[#00B3A4] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#009688]"
          >
            {service.action} →
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1fr_0.9fr] lg:px-8">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
            HOW WE CAN HELP
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
            Practical support for your technology needs.
          </h2>

          <p className="mt-6 leading-8 text-gray-600">
            {service.description}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 p-7 sm:p-9">
          <h2 className="text-xl font-bold">Service areas</h2>

          <ul className="mt-6 space-y-4">
            {service.offerings.map((item) => (
              <li key={item} className="flex gap-3 leading-7 text-gray-700">
                <span className="font-bold text-[#009E92]">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#F8FAFA] px-6 py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 rounded-2xl border border-gray-200 bg-white p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-black">Have a requirement?</h2>

            <p className="mt-2 max-w-xl leading-7 text-gray-600">
              Tell us what you need. We can discuss the scope, availability and
              appropriate next steps.
            </p>
          </div>

          <Link
            href="/#contact"
            className="inline-flex shrink-0 justify-center rounded-lg bg-[#0B0F12] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#009E92]"
          >
            Contact IDEYCV →
          </Link>
        </div>
      </section>

      <footer className="bg-[#080C0E] px-6 py-8 text-sm text-gray-400">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row">
          <p>
            © 2026 IDEYCV. All rights reserved. Operated by Champglad ICT
            Services Limited.
          </p>

          <Link href="/#home" className="hover:text-[#45D8CA]">
            Back to homepage ↑
          </Link>
        </div>
      </footer>
    </main>
  );
}
