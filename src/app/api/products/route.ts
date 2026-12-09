
import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase-server";

export async function GET() {
  await connection();

  try {
    const supabase = await createClient();

    // Fetch active categories, including parent-child relationships.
    const { data: categories, error: categoriesError } = await supabase
      .from("categories")
      .select(`
        id,
        name,
        slug,
        description,
        parent_id,
        sort_order
      `)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (categoriesError) {
      console.error("Categories API error:", categoriesError);

      return NextResponse.json(
        { error: "Unable to retrieve product categories." },
        { status: 500 }
      );
    }

    // Fetch published products only.
    const { data: products, error: productsError } = await supabase
      .from("public_products")
      .select(`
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
        warranty_text,
        created_at,
        updated_at
      `)
      .order("created_at", { ascending: false })
      .limit(50);

    if (productsError) {
      console.error("Products API error:", productsError);

      return NextResponse.json(
        { error: "Unable to retrieve products." },
        { status: 500 }
      );
    }

    // If no products exist, still return the active categories.
    if (!products || products.length === 0) {
      return NextResponse.json({
        success: true,
        count: 0,
        categoryCount: categories?.length ?? 0,
        categories: categories ?? [],
        products: [],
      });
    }

    // Fetch images belonging to the published products.
    const productIds = products.map((product) => product.id);

    const { data: productImages, error: imagesError } = await supabase
      .from("product_images")
      .select("id, product_id, storage_path, alt_text, sort_order")
      .in("product_id", productIds)
      .order("sort_order", { ascending: true });

    if (imagesError) {
      console.error("Product images API error:", imagesError);

      return NextResponse.json(
        { error: "Unable to retrieve product images." },
        { status: 500 }
      );
    }

    // Group image records by product.
    const imagesByProduct = new Map<
      string,
      {
        id: string;
        url: string;
        alt_text: string | null;
        sort_order: number;
      }[]
    >();

    for (const image of productImages ?? []) {
      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(image.storage_path);

      const productImage = {
        id: image.id,
        url: data.publicUrl,
        alt_text: image.alt_text,
        sort_order: image.sort_order,
      };

      const existingImages = imagesByProduct.get(image.product_id) ?? [];

      existingImages.push(productImage);
      imagesByProduct.set(image.product_id, existingImages);
    }

    // Attach images to their respective products.
    const productsWithImages = products.map((product) => ({
      ...product,
      images: imagesByProduct.get(product.id) ?? [],
    }));

    return NextResponse.json({
      success: true,
      count: productsWithImages.length,
      categoryCount: categories?.length ?? 0,
      categories: categories ?? [],
      products: productsWithImages,
    });
  } catch (error) {
    console.error("Products API failure:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
