
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  BatteryCharging,
  Keyboard,
  Monitor,
  PlugZap,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

type ProductImage = {
  id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
};

type Product = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  brand: string | null;
  model: string | null;
  sku: string;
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
  images: ProductImage[];
};

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  sort_order: number;
};

type CatalogueData = {
  categories: Category[];
  products: Product[];
};

type Filter = "all" | "in_stock" | "limited_stock" | "special_order";

const filters: { label: string; value: Filter }[] = [
  { label: "All products", value: "all" },
  { label: "In stock", value: "in_stock" },
  { label: "Limited stock", value: "limited_stock" },
  { label: "Special order", value: "special_order" },
];

const sparePartCategoryCards = [
  {
    slug: "laptop-batteries",
    title: "Laptop Batteries",
    tagline: "Reliable power. The right fit.",
    description: "Replacement batteries for supported laptop models.",
    Icon: BatteryCharging,
  },
  {
    slug: "laptop-keyboards",
    title: "Laptop Keyboards",
    tagline: "The right fit for your laptop.",
    description: "Find replacement keyboards by brand and model.",
    Icon: Keyboard,
  },
  {
    slug: "laptop-screens",
    title: "Laptop Screens",
    tagline: "Clear displays. Quality choices.",
    description: "Browse new and used compatible display replacements.",
    Icon: Monitor,
  },
  {
    slug: "laptop-chargers",
    title: "Laptop Chargers",
    tagline: "Dependable power for your device.",
    description: "Chargers and power adapters for different laptops.",
    Icon: PlugZap,
  },
];

async function fetchCatalogue(signal?: AbortSignal): Promise<CatalogueData> {
  const response = await fetch("/api/products", {
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to load the product catalogue.");
  }

  const result = await response.json();

  if (
    !result.success ||
    !Array.isArray(result.products) ||
    !Array.isArray(result.categories)
  ) {
    throw new Error("Invalid catalogue response.");
  }

  return {
    products: result.products as Product[],
    categories: result.categories as Category[],
  };
}

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

function getAvailability(status: Product["stock_status"]) {
  const labels: Record<Product["stock_status"], string> = {
    in_stock: "In stock",
    limited_stock: "Limited availability",
    supplier_verification: "Confirm with seller",
    special_order: "Special order",
    out_of_stock: "Currently unavailable",
  };

  return labels[status];
}

function getAvailabilityStyle(status: Product["stock_status"]) {
  const styles: Record<Product["stock_status"], string> = {
    in_stock: "bg-emerald-50 text-emerald-700",
    limited_stock: "bg-amber-50 text-amber-700",
    supplier_verification: "bg-blue-50 text-blue-700",
    special_order: "bg-purple-50 text-purple-700",
    out_of_stock: "bg-gray-100 text-gray-500",
  };

  return styles[status];
}

function getCondition(condition: Product["condition"]) {
  const labels = {
    new: "Brand new",
    used: "Used",
    refurbished: "Refurbished",
  };

  return labels[condition];
}

export default function ProductCatalogue() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshCatalogue = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchCatalogue();
      setProducts(data.products);
      setCategories(data.categories);
    } catch {
      setError("We could not load the catalogue. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchCatalogue(controller.signal)
      .then((data) => {
        setProducts(data.products);
        setCategories(data.categories);
        setError("");
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError("We could not load the catalogue. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const sparePartCategories = useMemo(
    () =>
      sparePartCategoryCards
        .map((card) => {
          const category = categories.find((item) => item.slug === card.slug);
          return category ? { ...card, category } : null;
        })
        .filter((item) => item !== null),
    [categories]
  );

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.brand,
        product.model,
        product.sku,
        product.short_description,
        product.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);
      const matchesFilter =
        filter === "all" || product.stock_status === filter;
      const matchesCategory =
        !selectedCategoryId || product.category_id === selectedCategoryId;

      return matchesSearch && matchesFilter && matchesCategory;
    });
  }, [products, search, filter, selectedCategoryId]);

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
    setSelectedCategoryId(null);
  };

  return (
    <section
      id="shop"
      className="scroll-mt-24 bg-[#F6F8F7] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Catalogue introduction */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
              IDEYCV PRODUCT DISCOVERY
            </p>

            <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight text-[#172321] sm:text-4xl lg:text-5xl">
              Find what you need. Buy with confidence.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#687570] sm:text-base">
              Explore laptops, phones, accessories and replacement parts
              available from Computer Village businesses. Compare product
              conditions, prices and stated warranty terms before making
              your decision.
            </p>
          </div>

          <Link
            href="#contact"
            className="w-fit shrink-0 text-sm font-bold text-[#008F84] transition hover:text-[#006F67]"
          >
            Need help finding a product? →
          </Link>
        </div>

        {/* Purchasing options */}
        <div className="mt-10 grid gap-6 border-y border-[#DDE7E2] py-7 sm:grid-cols-2 sm:gap-10">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-white text-[#087F75]">
              <ShoppingBag size={21} />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#172321]">
                Visit the seller
              </h3>
              <p className="mt-1 text-sm leading-6 text-[#687570]">
                Prefer to inspect a product yourself? Explore the listing
                and its details, then contact us if you need help locating
                the participating business.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-white text-[#087F75]">
              <Truck size={21} />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#172321]">
                Request assisted purchasing
              </h3>
              <p className="mt-1 text-sm leading-6 text-[#687570]">
                Can't visit Computer Village? Ask us to confirm availability,
                coordinate procurement and arrange dispatch to your address.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-[#78847E]">
          Installation, repairs and additional accessories can be requested
          separately. Their prices and any dispatch charges will be agreed
          with you before proceeding.
        </p>

        {/* Search and availability controls */}
        <div className="mt-9 border-y border-[#E1E9E5] py-5">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>

          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products, brands, models or SKU..."
            className="w-full min-w-0 border-0 bg-transparent py-3 text-sm text-[#172321] outline-none placeholder:text-[#8A9691] focus:ring-0 sm:text-base"
          />

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#89948F]">
              Availability
            </span>

            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === item.value
                    ? "bg-[#087F75] text-white"
                    : "bg-[#EAF0ED] text-[#53615B] hover:bg-[#DDE9E4] hover:text-[#172321]"
                }`}
              >
                {item.label}
              </button>
            ))}

            {(search || filter !== "all" || selectedCategoryId) && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto px-2 py-2 text-xs font-semibold text-[#008F84] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Spare-parts categories */}
        <div className="mt-12 sm:mt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
                LAPTOP SPARE PARTS
              </p>

              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#172321] sm:text-3xl">
                Find the right replacement.
              </h3>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#687570]">
                Browse available replacement parts by category. Check
                compatibility, product condition, price and warranty
                information before ordering.
              </p>
            </div>

            {selectedCategoryId && (
              <button
                type="button"
                onClick={() => setSelectedCategoryId(null)}
                className="w-fit text-sm font-bold text-[#008F84] hover:underline"
              >
                Show all products
              </button>
            )}
          </div>

          {sparePartCategories.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 border-y border-[#E1E9E5] sm:grid-cols-4">
              {sparePartCategories.map(
                ({ category, title, tagline, description, Icon }, index) => {
                  const isSelected = selectedCategoryId === category.id;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategoryId(
                          isSelected ? null : category.id
                        )
                      }
                      aria-pressed={isSelected}
                      aria-label={`${title}: ${description}`}
                      className={`group flex min-w-0 items-start gap-3 py-5 text-left transition sm:px-4 ${
                        index % 2 === 0 ? "pr-3" : "pl-3"
                      } ${
                        index >= 2
                          ? "border-t border-[#E1E9E5] sm:border-t-0"
                          : ""
                      } ${
                        index > 0 ? "sm:border-l sm:border-[#E1E9E5]" : ""
                      } ${
                        isSelected ? "text-[#007F75]" : "text-[#53615B]"
                      }`}
                    >
                      <Icon
                        aria-hidden="true"
                        size={21}
                        strokeWidth={1.7}
                        className={`mt-0.5 shrink-0 ${
                          isSelected
                            ? "text-[#008F84]"
                            : "text-[#87948E] group-hover:text-[#008F84]"
                        }`}
                      />

                      <span className="min-w-0">
                        <span className="block text-sm font-bold leading-5 text-[#172321] transition group-hover:text-[#008F84]">
                          {title}
                        </span>

                        <span className="mt-1 block text-[11px] font-semibold leading-4 text-[#008F84]">
                          {tagline}
                        </span>

                        <span className="mt-1 hidden text-xs leading-5 text-[#7A8781] sm:block">
                          {description}
                        </span>

                        <span className="mt-2 block text-[11px] font-semibold text-[#008F84]">
                          {isSelected ? "Selected" : "Browse →"}
                        </span>
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          ) : (
            !loading &&
            !error && (
              <p className="mt-5 text-sm text-[#687570]">
                Spare-part categories are not available right now.
              </p>
            )
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-24 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DDE8E3] border-t-[#009E92]" />
            <p className="mt-5 text-sm text-[#687570]">
              Loading our product catalogue...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-10 border-y border-red-200 py-10 text-center">
            <p className="font-semibold text-red-700">{error}</p>

            <button
              type="button"
              onClick={refreshCatalogue}
              className="mt-5 rounded-lg bg-[#172321] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#087F75]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty results */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="mt-10 border-y border-[#E1E9E5] px-4 py-16 text-center sm:py-20">
            <div className="text-3xl text-[#009E92]" aria-hidden="true">
              ⌕
            </div>

            <h3 className="mt-4 text-xl font-bold text-[#172321]">
              {products.length === 0
                ? "Our catalogue is being updated."
                : selectedCategory
                  ? `No ${selectedCategory.name.toLowerCase()} listed yet.`
                  : "No matching products found."}
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#687570]">
              {products.length === 0
                ? "Please contact our team to check product availability."
                : selectedCategory
                  ? "We are still adding products in this category. Contact our team if you need a specific replacement part."
                  : "Try another search term, category or availability filter."}
            </p>

            {(search || filter !== "all" || selectedCategoryId) && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 text-sm font-bold text-[#008F84] underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Product results */}
        {!loading && !error && filteredProducts.length > 0 && (
          <>
            <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-[#172321] sm:text-2xl">
                  {selectedCategory
                    ? selectedCategory.name
                    : "Available products"}
                </h3>

                <p className="mt-1 text-sm text-[#78847E]">
                  Showing{" "}
                  <strong className="text-[#172321]">
                    {filteredProducts.length}
                  </strong>{" "}
                  of {products.length} products
                </p>
              </div>

              {search && (
                <p className="break-all text-xs text-[#687570] sm:text-sm">
                  Search: <strong>{search}</strong>
                </p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const mainImage = product.images?.[0];
                const unavailable = product.stock_status === "out_of_stock";

                return (
                  <article
                    key={product.id}
                    className="group flex min-w-0 flex-col border-b border-[#E1E9E5] pb-5"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      aria-label={`View ${product.name}`}
                      className="block"
                    >
                      <div className="relative aspect-square overflow-hidden bg-[#EDF1EF] sm:aspect-[4/3]">
                        {mainImage ? (
                          <Image
                            src={mainImage.url}
                            alt={
                              mainImage.alt_text ||
                              `${product.name} product image`
                            }
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#9AA59F]">
                            <span className="text-3xl" aria-hidden="true">
                              ▧
                            </span>
                            <span className="px-2 text-center text-xs">
                              Product image coming soon
                            </span>
                          </div>
                        )}

                        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-1 text-[10px] font-semibold text-[#53615B] shadow-sm sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                          {getCondition(product.condition)}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col pt-3 sm:pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#008F84] sm:text-xs">
                        {product.brand || "Technology"}
                      </p>

                      <Link href={`/products/${product.slug}`}>
                        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-5 text-[#172321] transition group-hover:text-[#008F84] sm:text-base sm:leading-6">
                          {product.name}
                        </h3>
                      </Link>

                      {product.short_description && (
                        <p className="mt-2 hidden line-clamp-2 text-sm leading-6 text-[#7A8781] sm:block">
                          {product.short_description}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#89948F]">
                          Listed price
                        </p>

                        <p className="mt-1 text-base font-black tracking-tight text-[#172321] sm:text-xl">
                          {formatPrice(
                            Number(product.selling_price),
                            product.currency
                          )}
                        </p>

                        {product.warranty_text && (
                          <div className="mt-3 border-l-2 border-emerald-500 bg-emerald-50 px-3 py-2">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                              Warranty information
                            </p>
                            <p className="mt-0.5 text-xs font-semibold leading-5 text-emerald-900">
                              {product.warranty_text}
                            </p>
                          </div>
                        )}

                        {!product.warranty_text && (
                          <p className="mt-3 text-[11px] leading-5 text-[#89948F]">
                            Warranty information not specified. Please
                            confirm with the seller.
                          </p>
                        )}

                        <span
                          className={`mt-3 inline-flex max-w-full rounded-full px-2 py-1 text-[10px] font-semibold leading-4 sm:px-3 sm:text-xs ${getAvailabilityStyle(
                            product.stock_status
                          )}`}
                        >
                          {getAvailability(product.stock_status)}
                        </span>
                      </div>

                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#CBD8D1] px-3 py-2.5 text-xs font-bold text-[#34443D] transition hover:border-[#008F84] hover:bg-[#E8F6F3] hover:text-[#007F75] sm:text-sm"
                      >
                        View product details <span aria-hidden="true">→</span>
                      </Link>

                      {!unavailable && (
                        <Link
                          href="#contact"
                          className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-[#087F75] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#066B63] sm:text-sm"
                        >
                          Request assisted purchase
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Customer confidence and ordering information */}
        <div className="mt-16 border-t border-[#DDE7E2] pt-8 sm:mt-20">
          <h3 className="text-xl font-bold tracking-tight text-[#172321] sm:text-2xl">
            A clearer way to shop Computer Village.
          </h3>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#687570]">
            You can contact a participating business and arrange to visit
            its shop, or ask IDEYCV to help coordinate your purchase and
            delivery. Optional installation, repairs and extra accessories
            are discussed and agreed separately before any work begins.
          </p>

          <p className="mt-3 max-w-3xl text-xs leading-6 text-[#89948F]">
            Product availability, final prices, warranty coverage and
            dispatch arrangements must be confirmed before an order is
            placed. Any additional service or charge requires your approval.
          </p>

          <Link
            href="#contact"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#008F84] hover:text-[#006F67]"
          >
            Speak to our team <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
