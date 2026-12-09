
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import ProductGallery from "@/components/ProductGallery";
import { createClient } from "@/lib/supabase-server";

type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  brand: string | null;
  model: string | null;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  specifications: Record<string, unknown> | null;
  condition: "new" | "used" | "refurbished";
  selling_price: number;
  currency: string;
  stock_status:
    | "in_stock"
    | "limited_stock"
    | "supplier_verification"
    | "special_order"
    | "out_of_stock";
  warranty_text: string | null;
};

type ProductImage = {
  id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
};

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function getCondition(condition: Product["condition"]) {
  switch (condition) {
    case "used":
      return "UK Used";
    case "refurbished":
      return "Refurbished";
    default:
      return "Brand New";
  }
}

function getAvailability(status: Product["stock_status"]) {
  switch (status) {
    case "in_stock":
      return {
        label: "In stock",
        description: "This product is currently in stock.",
        style: "bg-emerald-50 text-emerald-700",
      };

    case "limited_stock":
      return {
        label: "Limited stock",
        description:
          "Limited quantity available. Please confirm before ordering.",
        style: "bg-amber-50 text-amber-700",
      };

    case "supplier_verification":
      return {
        label: "Supplier availability",
        description:
          "This product is listed through our supplier network. Availability and final stock status must be reconfirmed before payment.",
        style: "bg-blue-50 text-blue-700",
      };

    case "special_order":
      return {
        label: "Special order",
        description: "This product is available on request.",
        style: "bg-violet-50 text-violet-700",
      };

    default:
      return {
        label: "Currently unavailable",
        description:
          "Please contact our team for alternatives or restock information.",
        style: "bg-red-50 text-red-700",
      };
  }
}

function renderSpecification(value: unknown): string {
  if (value === null || value === undefined) {
    return "Not specified";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("public_products")
    .select(
      `
        id,
        category_id,
        name,
        slug,
        brand,
        model,
        sku,
        short_description,
        description,
        specifications,
        condition,
        selling_price,
        currency,
        stock_status,
        warranty_text
      `
    )
    .eq("slug", slug)
    .maybeSingle<Product>();

  if (productError) {
    throw new Error(`Unable to load product: ${productError.message}`);
  }

  if (!product) {
    notFound();
  }

  const { data: productImages, error: imageError } = await supabase
    .from("product_images")
    .select("id, storage_path, alt_text, sort_order")
    .eq("product_id", product.id)
    .order("sort_order", { ascending: true })
    .returns<ProductImage[]>();

  if (imageError) {
    throw new Error(`Unable to load product images: ${imageError.message}`);
  }

  const images =
    productImages?.map((image) => ({
      ...image,
      url: supabase.storage
        .from("product-images")
        .getPublicUrl(image.storage_path).data.publicUrl,
    })) ?? [];

  const availability = getAvailability(product.stock_status);

  const specifications =
    product.specifications &&
    typeof product.specifications === "object"
      ? Object.entries(product.specifications)
      : [];

  const formattedPrice = formatPrice(
    Number(product.selling_price),
    product.currency
  );

  const whatsappMessage = [
    "Hello CHAMPGLAD ICT SERVICES LIMITED,",
    "",
    "I am interested in purchasing this product:",
    "",
    `Product: ${product.name}`,
    `Model: ${product.model || "As listed"}`,
    `Listed price: ${formattedPrice}`,
    `Availability: ${availability.label}`,
    "",
    `Product link: https://champgladtech.com/products/${product.slug}`,
    "",
    "Please confirm current availability, final price and delivery options.",
  ].join("\n");

  const whatsappUrl = `https://wa.me/2349079021019?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <main className="min-h-screen bg-white text-[#0B0F12]">
      {/* Breadcrumb navigation */}
      <div className="border-b border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="transition hover:text-[#00B3A4]">
              Home
            </Link>

            <span>/</span>

            <Link
              href="/#shop"
              className="transition hover:text-[#00B3A4]"
            >
              Shop
            </Link>

            <span>/</span>

            <span className="font-medium text-gray-900">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Product gallery */}
          <ProductGallery
            images={images}
            productName={product.name}
          />

          {/* Product information */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#00B3A4]/10 px-3 py-1 text-xs font-semibold text-[#008f83]">
                {getCondition(product.condition)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${availability.style}`}
              >
                {availability.label}
              </span>
            </div>

            {product.brand && (
              <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-gray-500">
                {product.brand}
              </p>
            )}

            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {product.name}
            </h1>

            {product.model && (
              <p className="mt-2 text-sm text-gray-500">
                Model: {product.model}
              </p>
            )}

            {product.short_description && (
              <p className="mt-5 text-base leading-7 text-gray-600">
                {product.short_description}
              </p>
            )}

            {/* Price */}
            <div className="mt-7 border-y border-gray-100 py-6">
              <p className="text-sm text-gray-500">Our listed price</p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-[#0B0F12]">
                {formattedPrice}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Final availability and order details are confirmed before payment.
              </p>
            </div>

            {/* Availability */}
            <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm font-semibold text-gray-900">
                Availability information
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {availability.description}
              </p>
            </div>

            {/* Direct WhatsApp purchase */}
            <div className="mt-7">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#25D366] px-6 py-4 text-base font-bold text-white shadow-sm transition hover:bg-[#1fb85a]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.88c0 2.09.55 4.13 1.59 5.93L.12 24l6.34-1.66a11.9 11.9 0 0 0 5.64 1.43h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.24-6.15-3.47-8.41ZM12.1 21.75h-.01a9.88 9.88 0 0 1-5.03-1.37l-.36-.21-3.76.99 1-3.67-.24-.38a9.85 9.85 0 0 1-1.51-5.23c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 0 1 2.9 7.01c0 5.46-4.45 9.91-9.92 9.91Zm5.44-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.25-.59-.5-.51-.68-.52h-.58c-.2 0-.53.07-.8.37-.28.3-1.06 1.03-1.06 2.5s1.09 2.9 1.24 3.1c.15.2 2.15 3.28 5.2 4.6.73.31 1.3.5 1.75.64.73.23 1.39.2 1.91.12.58-.09 1.77-.73 2.02-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" />
                </svg>

                Buy via WhatsApp
              </a>

              <p className="mt-3 text-center text-xs leading-5 text-gray-500">
                Chat directly with our sales team. Confirm availability and
                ordering details before making payment.
              </p>
            </div>

            {/* Bulk quotation */}
            <div className="mt-6 rounded-xl border border-[#00B3A4]/30 bg-[#00B3A4]/5 p-5">
              <h3 className="font-bold text-gray-900">
                Buying in bulk?
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Need multiple units for your business, school, office or
                organisation? Request a dedicated bulk quotation.
              </p>

              <Link
                href="/#contact"
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-[#00B3A4] px-5 py-2 text-sm font-semibold text-[#008f83] transition hover:bg-[#00B3A4] hover:text-white"
              >
                Request bulk quotation
              </Link>
            </div>

            {/* Warranty */}
            {product.warranty_text && (
              <div className="mt-7 flex gap-3 border-t border-gray-100 pt-6">
                <span className="text-xl">✓</span>

                <div>
                  <p className="text-sm font-semibold">
                    Warranty information
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {product.warranty_text}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description and specifications */}
        <div className="mt-16 grid gap-12 border-t border-gray-100 pt-12 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">Product description</h2>

            <div className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-600">
              {product.description ||
                product.short_description ||
                "Contact our team for more information about this product."}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Technical specifications
            </h2>

            {specifications.length > 0 ? (
              <dl className="mt-5 divide-y divide-gray-100">
                {specifications.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-2 gap-4 py-3 text-sm"
                  >
                    <dt className="font-medium capitalize text-gray-500">
                      {key.replace(/[_-]/g, " ")}
                    </dt>

                    <dd className="break-words text-right font-medium text-gray-900">
                      {renderSpecification(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-sm leading-6 text-gray-500">
                Detailed specifications are available on request.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm font-medium text-gray-500">
            Loading product details...
          </p>
        </main>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
