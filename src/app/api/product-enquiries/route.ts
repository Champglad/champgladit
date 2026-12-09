
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid enquiry details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const productId =
      typeof data.productId === "string" ? data.productId.trim() : "";
    const customerName =
      typeof data.customerName === "string" ? data.customerName.trim() : "";
    const customerEmail =
      typeof data.customerEmail === "string"
        ? data.customerEmail.trim()
        : "";
    const customerPhone =
      typeof data.customerPhone === "string"
        ? data.customerPhone.trim()
        : "";
    const message =
      typeof data.message === "string" ? data.message.trim() : "";

    if (
      !productId ||
      !customerName ||
      !customerPhone ||
      !message
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (customerName.length < 2 || customerName.length > 120) {
      return NextResponse.json(
        { error: "Enter a name between 2 and 120 characters." },
        { status: 400 }
      );
    }

    if (customerPhone.length < 7 || customerPhone.length > 30) {
      return NextResponse.json(
        { error: "Enter a valid phone number." },
        { status: 400 }
      );
    }

    if (customerEmail.length > 254) {
      return NextResponse.json(
        { error: "Email address is too long." },
        { status: 400 }
      );
    }

    if (
      customerEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 2000) {
      return NextResponse.json(
        { error: "Your message must be between 5 and 2000 characters." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data: enquiryNumber, error } = await supabase.rpc(
      "submit_product_enquiry",
      {
        p_product_id: productId,
        p_customer_name: customerName,
        p_customer_email: customerEmail || null,
        p_customer_phone: customerPhone,
        p_message: message,
      }
    );

    if (error) {
      console.error("Product enquiry submission failed:", error.message);

      return NextResponse.json(
        { error: "We could not submit your enquiry. Please try again." },
        { status: 400 }
      );
    }

    if (typeof enquiryNumber !== "string" || !enquiryNumber) {
      return NextResponse.json(
        { error: "We could not confirm your enquiry reference." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        enquiryNumber,
        message: "Your product enquiry has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Product enquiry API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
