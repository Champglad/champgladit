"use client";

import Image from "next/image";
import Link from "next/link";
import { BatteryCharging, Keyboard, Monitor, PlugZap } from "lucide-react";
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
    description: "Replacement batteries for supported laptop models.",
    Icon: BatteryCharging,
  },
  {
    slug: "laptop-keyboards",
    title: "Laptop Keyboards",
    description: "Find replacement keyboards by brand and model.",
    Icon: Keyboard,
  },
  {
    slug: "laptop-screens",
    title: "Laptop Screens",
    description: "Browse compatible laptop display replacements.",
    Icon: Monitor,
  },
  {
    slug: "laptop-chargers",
    title: "Laptop Chargers",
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
    supplier_verification: "Available from supplier",
    special_order: "Special order",
    out_of_stock: "Currently unavailable",
  };

  return labels[status];
}

function getAvailabilityStyle(status: Product["stock_status"]) {
  const styles: Record<Product["stock_status"], string> = {
    in_stock: "bg-green-50 text-green-700",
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
    used: "UK Used",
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
    <section id="shop" className="bg-[#F5F8F8] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
              TECHNOLOGY MARKETPLACE
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-[#0B0F12] sm:text-5xl">
              Find the technology you need.
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-gray-600">
              Browse laptops, phones, accessories and replacement parts.
              Choose a product to view its details and available ordering
              options.
            </p>
          </div>
          <Link
            href="#contact"
            className="shrink-0 text-sm font-bold text-[#009E92] hover:underline"
          >
            Contact us about a product →
          </Link>
        </div>

        <div className="mt-10">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <div className="relative">
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brands, models or SKU..."
              className="w-full rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm text-[#0B0F12] outline-none transition placeholder:text-gray-400 focus:border-[#00B3A4] focus:ring-2 focus:ring-[#00B3A4]/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500 hover:text-[#009E92]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Availability filters are separate from product categories. */}
        <div className="mt-6 flex flex-wrap gap-3">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                filter === item.value
                  ? "border-[#00B3A4] bg-[#00B3A4] text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#00B3A4] hover:text-[#009E92]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Laptop spare-parts category cards */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#009E92]">
                LAPTOP SPARE PARTS
              </p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-[#0B0F12] sm:text-3xl">
                What part are you looking for?
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                Select a part category to see available options. Compare the
                listed brand, model, compatibility and price.
              </p>
            </div>
            {selectedCategoryId && (
              <button
                type="button"
                onClick={() => setSelectedCategoryId(null)}
                className="shrink-0 text-sm font-bold text-[#009E92] hover:underline"
              >
                Show all products
              </button>
            )}
          </div>

          {sparePartCategories.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sparePartCategories.map(
                ({ category, title, description, Icon }) => {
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
                      className={`group flex min-h-48 flex-col rounded-2xl border bg-white p-5 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg ${
                        isSelected
                          ? "border-[#00B3A4] ring-2 ring-[#00B3A4]/15"
                          : "border-gray-200 hover:border-[#00B3A4]/60"
                      }`}
                    >
                      <div className="flex h-20 w-full items-center justify-center rounded-xl bg-[#E8F8F6] text-[#009E92] transition group-hover:bg-[#DDF5F1]">
                        <Icon
                          aria-hidden="true"
                          size={42}
                          strokeWidth={1.6}
                        />
                      </div>
                      <span className="mt-4 text-base font-bold text-[#0B0F12]">
                        {title}
                      </span>
                      <span className="mt-1 text-sm leading-5 text-gray-500">
                        {description}
                      </span>
                      <span className="mt-4 text-xs font-bold text-[#009E92]">
                        {isSelected
                          ? "Selected — showing products"
                          : "Browse category →"}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          ) : (
            !loading &&
            !error && (
              <p className="mt-5 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
                Spare-part categories are not available right now.
              </p>
            )
          )}
        </div>

        {loading && (
          <div className="py-24 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#00B3A4]" />
            <p className="mt-5 text-sm text-gray-500">
              Loading our product catalogue...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={refreshCatalogue}
              className="mt-5 rounded-lg bg-[#0B0F12] px-6 py-3 text-sm font-bold text-white hover:bg-[#00A99B]"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="mt-10 rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F8F6] text-2xl text-[#009E92]">
              ⌕
            </div>
            <h3 className="mt-5 text-xl font-bold text-[#0B0F12]">
              {products.length === 0
                ? "Our catalogue is being updated."
                : selectedCategory
                  ? `No ${selectedCategory.name.toLowerCase()} listed yet.`
                  : "No matching products found."}
            </h3>
            <p className="mt-3 text-sm leading-6 text-gray-500">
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
                className="mt-5 text-sm font-bold text-[#009E92] underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-[#0B0F12]">
                  {selectedCategory
                    ? selectedCategory.name
                    : "Available products"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Showing{" "}
                  <strong className="text-[#0B0F12]">
                    {filteredProducts.length}
                  </strong>{" "}
                  of {products.length} products
                </p>
              </div>
              {search && (
                <p className="text-sm text-gray-500">
                  Search: <strong>{search}</strong>
                </p>
              )}
            </div>

            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const mainImage = product.images?.[0];

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#00B3A4]/50 hover:shadow-xl"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      aria-label={`View ${product.name}`}
                      className="block"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#F0F2F3]">
                        {mainImage ? (
                          <Image
                            src={mainImage.url}
                            alt={
                              mainImage.alt_text ||
                              `${product.name} product image`
                            }
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-contain p-4 transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-400">
                            <span className="text-4xl">▧</span>
                            <span className="text-sm font-medium">
                              Product image coming soon
                            </span>
                          </div>
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
                          {getCondition(product.condition)}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#009E92]">
                        {product.brand || "Technology"}
                      </p>
                      <Link href={`/products/${product.slug}`}>
                        <h3 className="mt-2 line-clamp-2 min-h-12 text-base font-bold text-[#0B0F12] transition group-hover:text-[#009E92]">
                          {product.name}
                        </h3>
                      </Link>
                      {product.short_description && (
                        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
                          {product.short_description}
                        </p>
                      )}
                      <div className="mt-auto border-t border-gray-100 pt-4">
                        <p className="text-xl font-black text-[#0B0F12]">
                          {formatPrice(
                            Number(product.selling_price),
                            product.currency
                          )}
                        </p>
                        <span
                          className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getAvailabilityStyle(
                            product.stock_status
                          )}`}
                        >
                          {getAvailability(product.stock_status)}
                        </span>
                      </div>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-5 block rounded-lg bg-[#0B0F12] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#00A99B]"
                      >
                        View product →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
