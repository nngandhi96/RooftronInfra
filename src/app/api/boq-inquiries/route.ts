import { NextResponse } from "next/server";
import {
  getSupabaseConfig,
  getSupabaseServerClient,
} from "@/lib/supabase/server";
import type { BoqInquiryPayload } from "@/types/product";

function generateQuoteRef(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `RIS-BOQ-${randomDigits}`;
}

function isNetworkFetchError(error: {
  message?: string;
  details?: string;
}): boolean {
  const combined = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
  return (
    combined.includes("fetch failed") ||
    combined.includes("failed to fetch") ||
    combined.includes("enotfound") ||
    combined.includes("econnrefused") ||
    combined.includes("etimedout") ||
    combined.includes("econnreset") ||
    combined.includes("network")
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BoqInquiryPayload>;

    const companyName = body.companyName?.trim() ?? "";
    const contactPerson = body.contactPerson?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const siteLocation = body.siteLocation?.trim() ?? "";
    const primaryProduct = body.primaryProduct?.trim() ?? "";
    const estimatedVolume = body.estimatedVolume?.trim() ?? "";
    const boqNotes = body.boqNotes?.trim() ?? "";

    if (
      !companyName ||
      !contactPerson ||
      !phone ||
      !email ||
      !siteLocation ||
      !primaryProduct
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete all required BOQ fields (Company, Contact Person, Phone, Email, Delivery Location, and Primary Product).",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid official email address." },
        { status: 400 }
      );
    }

    const supabaseConfig = getSupabaseConfig();
    if (!supabaseConfig.valid) {
      return NextResponse.json(
        {
          error:
            supabaseConfig.reason ||
            "Database connection is not configured yet. Please send your requirement via WhatsApp or Email below.",
          code: "SUPABASE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const supabase = getSupabaseServerClient();
    const quoteRef = generateQuoteRef();
    const record = {
      quote_ref: quoteRef,
      company_name: companyName,
      contact_person: contactPerson,
      phone,
      email,
      site_location: siteLocation,
      primary_product: primaryProduct,
      estimated_volume: estimatedVolume || null,
      boq_notes: boqNotes || null,
      status: "new",
    };

    let { error } = await supabase.from("boq_inquiries").insert(record);

    if (error && isNetworkFetchError(error)) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      ({ error } = await supabase.from("boq_inquiries").insert(record));
    }

    if (error) {
      let host = "unknown";
      try {
        host = new URL(supabaseConfig.url).host;
      } catch {
        // Ignore parse failure; handled above
      }
      console.error("Supabase BOQ insert error:", {
        host,
        code: error.code,
        message: error.message,
        details: error.details,
      });

      if (isNetworkFetchError(error)) {
        return NextResponse.json(
          {
            error:
              "Unable to reach our database server right now (the Supabase project may be paused or unreachable). Please submit your inquiry directly via WhatsApp or Email below.",
            code: "SUPABASE_UNREACHABLE",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error:
            error.message ||
            "Failed to record BOQ inquiry. Please submit directly via WhatsApp or Email below.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        quoteRef,
        companyName,
        primaryProduct,
        siteLocation,
        createdAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("BOQ inquiry API error:", err);
    return NextResponse.json(
      { error: "Unable to process BOQ inquiry request. Please try again." },
      { status: 500 }
    );
  }
}
