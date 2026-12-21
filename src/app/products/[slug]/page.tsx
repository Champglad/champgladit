
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  MapPin,
  Truck,
  Wrench,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";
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
      return "Used";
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
        description: "This product is currently listed as in stock.",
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

const WHATSAPP_NUMBER = "2349079021019";

function createWhatsAppLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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

  const productDetails = [
    `Product: ${product.name}`,
    `Brand: ${product.brand || "Not specified"}`,
    `Model: ${product.model || "As listed"}`,
    `Condition: ${getCondition(product.condition)}`,
    `Listed price: ${formattedPrice}`,
    `Availability: ${availability.label}`,
    `Warranty: ${product.warranty_text || "Not specified"}`,
    `Product reference: ${product.slug}`,
  ].join("\n");

  const visitSellerMessage = [
    "Hello IDEYCV,",
    "",
    "I am interested in visiting the seller to inspect and purchase this product.",
    "",
    productDetails,
    "",
    "Please confirm the participating shop's name, address, product availability and final price so I can arrange a direct visit.",
  ].join("\n");

  const assistedPurchaseMessage = [
    "Hello IDEYCV,",
    "",
    "I would like to request assistance with purchasing this product.",
    "",
    productDetails,
    "",
    "Please help me:",
    "- Confirm product availability and final price.",
    "- Coordinate procurement with the seller.",
    "- Arrange dispatch to my address.",
    "- Confirm any applicable dispatch charges.",
    "",
    "Optional services I may require:",
    "- Installation or configuration.",
    "- Additional accessories.",
    "- Other agreed services.",
    "",
    "Please provide a quotation for any optional services before proceeding.",
    "",
    "I understand that procurement and additional services must be agreed upon before payment or work begins.",
  ].join("\n");

  const bulkMessage = [
    "Hello IDEYCV,",
    "",
    "I would like a bulk quotation for this product.",
    "",
    productDetails,
    "",
    "Please confirm available quantities, pricing and applicable terms.",
  ].join("\n");

  const visitSellerUrl = createWhatsAppLink(visitSellerMessage);
  const assistedPurchaseUrl = createWhatsAppLink(
    assistedPurchaseMessage
  );
  const bulkQuotationUrl = createWhatsAppLink(bulkMessage);

  const unavailable = product.stock_status === "out_of_stock";

  return (
    <main className="min-h-screen bg-[#F6F8F7] text-[#172321]">
      {/* Breadcrumb */}
      <div className="border-b border-[#E1E9E5] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-[#78847E]">
            <Link href="/" className="transition hover:text-[#008F84]">
              Home
            </Link>

            <span>/</span>

            <Link
              href="/#shop"
              className="transition hover:text-[#008F84]"
            >
              Products
            </Link>

            <span>/</span>

            <span className="font-medium text-[#172321]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Product gallery */}
          <div>
            <ProductGallery
              images={images}
              productName={product.name}
            />
          </div>

          {/* Product information */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#087F75]/10 px-3 py-1 text-xs font-semibold text-[#087F75]">
                {getCondition(product.condition)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${availability.style}`}
              >
                {availability.label}
              </span>
            </div>

            {product.brand && (
              <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[#78847E]">
                {product.brand}
              </p>
            )}

            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {product.name}
            </h1>

            {product.model && (
              <p className="mt-2 text-sm text-[#78847E]">
                Model: {product.model}
              </p>
            )}

            {product.short_description && (
              <p className="mt-5 text-base leading-7 text-[#687570]">
                {product.short_description}
              </p>
            )}

            {/* Price */}
            <div className="mt-7 border-y border-[#DDE7E2] py-6">
              <p className="text-sm font-medium text-[#78847E]">
                Listed price
              </p>

              <p className="mt-1 text-3xl font-black tracking-tight text-[#172321]">
                {formattedPrice}
              </p>

              <p className="mt-2 text-xs leading-5 text-[#78847E]">
                Confirm current availability and final price before
                completing your purchase.
              </p>
            </div>

            {/* Warranty */}
            <div className="mt-6 flex items-start gap-3 border-b border-[#DDE7E2] pb-6">
              <ShieldCheck
                size={22}
                className="mt-0.5 shrink-0 text-[#087F75]"
              />

              <div>
                <p className="text-sm font-bold text-[#172321]">
                  Warranty information
                </p>

                <p className="mt-1 text-sm leading-6 text-[#687570]">
                  {product.warranty_text ||
                    "Warranty terms have not been specified. Please confirm the applicable terms with the seller before purchasing."}
                </p>
              </div>
            </div>

            {/* Availability */}
            <div className="mt-6">
              <p className="text-sm font-bold text-[#172321]">
                Availability
              </p>

              <p className="mt-2 text-sm leading-6 text-[#687570]">
                {availability.description}
              </p>
            </div>

            {/* Purchase options */}
            <div className="mt-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087F75]">
                Choose how you want to purchase
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#172321]">
                Two ways to get your product
              </h2>

              {/* Direct visit */}
              <div className="mt-5 border border-[#DDE7E2] bg-white p-5">
                <div className="flex items-start gap-3">
                  <MapPin
                    size={22}
                    className="mt-0.5 shrink-0 text-[#087F75]"
                  />

                  <div>
                    <h3 className="font-bold text-[#172321]">
                      Visit the seller
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#687570]">
                      Prefer to inspect the product yourself? Ask us
                      for the participating shop's location and
                      arrange a direct visit to Computer Village.
                    </p>
                  </div>
                </div>

                <a
                  href={visitSellerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 border border-[#087F75] px-5 py-3 text-sm font-bold text-[#087F75] transition hover:bg-[#E8F6F3]"
                >
                  Get seller's shop details
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              {/* Assisted procurement */}
              <div className="mt-4 border border-[#087F75]/30 bg-[#EAF5F2] p-5">
                <div className="flex items-start gap-3">
                  <Truck
                    size={23}
                    className="mt-0.5 shrink-0 text-[#087F75]"
                  />

                  <div>
                    <h3 className="font-bold text-[#172321]">
                      Let IDEYCV arrange it for you
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#53615B]">
                      Can't visit Computer Village? Request assisted
                      purchasing. We can coordinate with the seller,
                      confirm the agreed product price and arrange
                      dispatch to your address.
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-[#CFE2DA] pt-4">
                  <div className="flex items-start gap-2 text-sm text-[#53615B]">
                    <PackageCheck
                      size={17}
                      className="mt-0.5 shrink-0 text-[#087F75]"
                    />
                    <span>
                      Product availability and price confirmed before
                      procurement.
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-[#53615B]">
                    <Wrench
                      size={17}
                      className="mt-0.5 shrink-0 text-[#087F75]"
                    />
                    <span>
                      Installation, configuration and extra accessories
                      can be discussed separately.
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-[#53615B]">
                    <Truck
                      size={17}
                      className="mt-0.5 shrink-0 text-[#087F75]"
                    />
                    <span>
                      Dispatch arrangements and any applicable delivery
                      charges will be confirmed with you.
                    </span>
                  </div>
                </div>

                <a
                  href={assistedPurchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 bg-[#087F75] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#066B63]"
                >
                  Request assisted purchase
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              {!unavailable && (
                <p className="mt-4 text-xs leading-5 text-[#78847E]">
                  No optional installation, accessories or other
                  additional services will be arranged without your
                  approval.
                </p>
              )}

              {unavailable && (
                <p className="mt-4 text-xs leading-5 text-red-700">
                  This product is currently unavailable. Contact our
                  team to ask about alternatives or restocking.
                </p>
              )}
            </div>

            {/* Bulk quotation */}
            <div className="mt-8 border-t border-[#DDE7E2] pt-6">
              <h3 className="font-bold text-[#172321]">
                Buying in bulk?
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#687570]">
                Need multiple units for your business, school, office
                or organisation? Request a dedicated quotation.
              </p>

              <a
                href={bulkQuotationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center justify-center border border-[#CBD8D1] px-5 py-2 text-sm font-semibold text-[#34443D] transition hover:border-[#087F75] hover:bg-[#E8F6F3] hover:text-[#087F75]"
              >
                Request bulk quotation
              </a>
            </div>
          </div>
        </div>

        {/* Description and specifications */}
        <div className="mt-16 grid gap-12 border-t border-[#DDE7E2] pt-12 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-[#172321]">
              Product description
            </h2>

            <div className="mt-5 whitespace-pre-line text-sm leading-7 text-[#687570]">
              {product.description ||
                product.short_description ||
                "Contact our team for more information about this product."}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#172321]">
              Technical specifications
            </h2>

            {specifications.length > 0 ? (
              <dl className="mt-5 divide-y divide-[#E1E9E5]">
                {specifications.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-2 gap-4 py-3 text-sm"
                  >
                    <dt className="font-medium capitalize text-[#78847E]">
                      {key.replace(/[_-]/g, " ")}
                    </dt>

                    <dd className="break-words text-right font-medium text-[#172321]">
                      {renderSpecification(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-sm leading-6 text-[#78847E]">
                Detailed specifications are available on request.
              </p>
            )}
          </div>
        </div>

        {/* Customer confidence information */}
        <div className="mt-16 border-t border-[#DDE7E2] pt-8">
          <h2 className="text-xl font-bold text-[#172321]">
            Shop with clear information.
          </h2>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#687570]">
            IDEYCV helps customers discover products and participating
            Computer Village businesses. Product descriptions, prices,
            condition, warranty and availability should be confirmed
            before a purchase is completed.
          </p>

          <p className="mt-3 max-w-3xl text-xs leading-6 text-[#89948F]">
            Assisted procurement, optional services and dispatch are
            subject to confirmation and agreement before proceeding.
            Product payments, receipts, warranty obligations and
            applicable return arrangements must be confirmed with
            the responsible seller or service provider.
          </p>

          <Link
            href="/#contact"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#087F75] hover:text-[#066B63]"
          >
            Contact IDEYCV <span aria-hidden="true">→</span>
          </Link>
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
        <main className="flex min-h-screen items-center justify-center bg-[#F6F8F7]">
          <p className="text-sm font-medium text-[#687570]">
            Loading product details...
          </p>
        </main>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
