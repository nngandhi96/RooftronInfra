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

function isPermissionOrRlsError(error: {
  code?: string;
  message?: string;
}): boolean {
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42501" ||
    msg.includes("permission denied") ||
    msg.includes("row-level security")
  );
}

function isTransientUpstreamError(error: {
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
    combined.includes("network") ||
    combined.includes("<!doctype") ||
    combined.includes("<html") ||
    combined.includes("cloudflare") ||
    combined.includes("web server is down") ||
    /\b5(0[234]|2[0-4])\b/.test(combined)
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
    const fallbackValues: Record<string, string> = {
      full_name: contactPerson,
      name: contactPerson,
      customer_name: contactPerson,
      client_name: contactPerson,
      company: companyName,
      city: siteLocation,
      state: siteLocation,
      location: siteLocation,
      address: siteLocation,
      product: primaryProduct,
      service: primaryProduct,
      quantity: estimatedVolume || "Not specified",
      volume: estimatedVolume || "Not specified",
      message: boqNotes || `${primaryProduct} - ${siteLocation}`,
      notes: boqNotes || `${primaryProduct} - ${siteLocation}`,
      requirements: boqNotes || `${primaryProduct} - ${siteLocation}`,
      subject: `Quote Inquiry: ${primaryProduct}`,
      mobile: phone,
    };

    const record: Record<string, string | null> = {
      quote_ref: quoteRef,
      company_name: companyName,
      contact_person: contactPerson,
      full_name: contactPerson,
      phone,
      email,
      site_location: siteLocation,
      primary_product: primaryProduct,
      estimated_volume: estimatedVolume || null,
      boq_notes: boqNotes || null,
      status: "new",
    };

    let { error } = await supabase.from("boq_inquiries").insert(record);

    const retryDelaysMs = [350, 800];
    for (const delayMs of retryDelaysMs) {
      if (!error || !isTransientUpstreamError(error)) break;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      ({ error } = await supabase.from("boq_inquiries").insert(record));
    }

    for (let attempt = 0; attempt < 6 && error; attempt++) {
      const msg = error.message ?? "";
      const missingColMatch =
        error.code === "PGRST204"
          ? msg.match(/Could not find the '([^']+)' column/i)
          : null;
      const notNullColMatch =
        error.code === "23502"
          ? msg.match(/null value in column "([^"]+)"/i)
          : null;

      if (missingColMatch) {
        const missingCol = missingColMatch[1];
        if (!(missingCol in record)) break;
        delete record[missingCol];
        ({ error } = await supabase.from("boq_inquiries").insert(record));
      } else if (notNullColMatch) {
        const requiredCol = notNullColMatch[1];
        if (record[requiredCol]) break;
        record[requiredCol] =
          fallbackValues[requiredCol] || boqNotes || primaryProduct || contactPerson;
        ({ error } = await supabase.from("boq_inquiries").insert(record));
      } else {
        break;
      }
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
        message: error.message?.slice(0, 300),
        details: error.details?.slice(0, 300),
      });

      if (
        isTransientUpstreamError(error) ||
        error.message?.trim().startsWith("<")
      ) {
        return NextResponse.json(
          {
            error:
              "Our database server is momentarily waking up or unreachable. Please click 'Generate Quote Inquiry' again in a few seconds, or send your requirement directly via WhatsApp or Email below.",
            code: "SUPABASE_UNREACHABLE",
          },
          { status: 503 }
        );
      }

      if (isPermissionOrRlsError(error)) {
        return NextResponse.json(
          {
            error:
              "Online inquiry submission is temporarily unavailable. Please submit your requirement directly via WhatsApp or Email below.",
            code: "SUPABASE_PERMISSION_DENIED",
          },
          { status: 500 }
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
