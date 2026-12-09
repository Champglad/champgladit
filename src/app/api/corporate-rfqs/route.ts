import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type RFQItem = {
  product_id: string | null;
  requested_product: string;
  specifications: string | null;
  quantity: number;
};

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    // Reject oversized submissions before parsing the body.
    const contentLength = Number(request.headers.get("content-length") || 0);

    if (contentLength > 64 * 1024) {
      return NextResponse.json(
        { error: "Your submission is too large." },
        { status: 413 }
      );
    }

    const rawBody = await request.text();

    if (rawBody.length > 64 * 1024) {
      return NextResponse.json(
        { error: "Your submission is too large." },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid submission format." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid RFQ details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const organizationName = cleanString(data.organizationName);
    const organizationType = cleanString(data.organizationType);
    const contactName = cleanString(data.contactName);
    const email = cleanString(data.email);
    const phone = cleanString(data.phone);
    const requirements = cleanString(data.requirements);
    const budgetRange = cleanString(data.budgetRange);
    const deliveryLocation = cleanString(data.deliveryLocation);

    if (
      organizationName.length < 2 ||
      organizationName.length > 200
    ) {
      return NextResponse.json(
        { error: "Enter an organization name between 2 and 200 characters." },
        { status: 400 }
      );
    }

    if (contactName.length < 2 || contactName.length > 120) {
      return NextResponse.json(
        { error: "Enter a contact name between 2 and 120 characters." },
        { status: 400 }
      );
    }

    if (phone.length < 7 || phone.length > 30) {
      return NextResponse.json(
        { error: "Enter a valid phone number." },
        { status: 400 }
      );
    }

    if (email.length > 254 || (email && !EMAIL_REGEX.test(email))) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (organizationType.length > 100) {
      return NextResponse.json(
        { error: "Organization type is too long." },
        { status: 400 }
      );
    }

    if (requirements.length < 5 || requirements.length > 3000) {
      return NextResponse.json(
        { error: "Requirements must be between 5 and 3000 characters." },
        { status: 400 }
      );
    }

    if (budgetRange.length > 150 || deliveryLocation.length > 300) {
      return NextResponse.json(
        { error: "Budget or delivery information is too long." },
        { status: 400 }
      );
    }

    if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > 30) {
      return NextResponse.json(
        { error: "Provide between 1 and 30 requested items." },
        { status: 400 }
      );
    }

    const items: RFQItem[] = [];
    let totalQuantity = 0;

    for (const rawItem of data.items) {
      if (
        !rawItem ||
        typeof rawItem !== "object" ||
        Array.isArray(rawItem)
      ) {
        return NextResponse.json(
          { error: "One or more requested items are invalid." },
          { status: 400 }
        );
      }

      const item = rawItem as Record<string, unknown>;

      const requestedProduct = cleanString(item.requestedProduct);
      const specifications = cleanString(item.specifications);
      const productId = cleanString(item.productId);

      if (
        requestedProduct.length < 2 ||
        requestedProduct.length > 200
      ) {
        return NextResponse.json(
          { error: "Each product name must be between 2 and 200 characters." },
          { status: 400 }
        );
      }

      if (specifications.length > 1000) {
        return NextResponse.json(
          { error: "Product specifications cannot exceed 1000 characters." },
          { status: 400 }
        );
      }

      if (
        !Number.isInteger(item.quantity) ||
        (item.quantity as number) < 1 ||
        (item.quantity as number) > 100000
      ) {
        return NextResponse.json(
          { error: "Each item must have a valid quantity." },
          { status: 400 }
        );
      }

      if (productId && !UUID_REGEX.test(productId)) {
        return NextResponse.json(
          { error: "An invalid product reference was supplied." },
          { status: 400 }
        );
      }

      totalQuantity += item.quantity as number;

      if (totalQuantity > 1000000) {
        return NextResponse.json(
          { error: "The total requested quantity is too large." },
          { status: 400 }
        );
      }

      items.push({
        product_id: productId || null,
        requested_product: requestedProduct,
        specifications: specifications || null,
        quantity: item.quantity as number,
      });
    }

    const supabase = await createClient();

    const { data: enquiryNumber, error } = await supabase.rpc(
      "submit_corporate_rfq",
      {
        p_organization_name: organizationName,
        p_organization_type: organizationType || null,
        p_contact_name: contactName,
        p_email: email || null,
        p_phone: phone,
        p_requirements: requirements,
        p_budget_range: budgetRange || null,
        p_delivery_location: deliveryLocation || null,
        p_items: items,
      }
    );

    if (error) {
      console.error("Corporate RFQ submission failed:", error.message);

      return NextResponse.json(
        { error: "We could not submit your request. Please try again." },
        { status: 400 }
      );
    }

    if (typeof enquiryNumber !== "string" || !enquiryNumber) {
      return NextResponse.json(
        { error: "Your request could not be confirmed. Please contact us." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        enquiryNumber,
        message: "Your quotation request has been received successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Corporate RFQ API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}

