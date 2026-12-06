import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getSupabaseConfig,
  getSupabaseServerClient,
} from "@/lib/supabase/server";
import type { AdminInquiryRecord, InquiryStatus } from "@/types/product";

const VALID_STATUSES: readonly InquiryStatus[] = [
  "new",
  "in_review",
  "quoted",
  "closed",
];

function isValidStatus(value: unknown): value is InquiryStatus {
  return (
    typeof value === "string" &&
    VALID_STATUSES.includes(value as InquiryStatus)
  );
}

function normalizeRow(row: Record<string, unknown>): AdminInquiryRecord {
  const contact =
    typeof row.contact_person === "string" && row.contact_person.trim()
      ? row.contact_person
      : typeof row.full_name === "string"
        ? row.full_name
        : "";

  return {
    id: String(row.id ?? ""),
    quote_ref: String(row.quote_ref ?? ""),
    company_name: String(row.company_name ?? ""),
    contact_person: contact,
    phone: String(row.phone ?? ""),
    email: String(row.email ?? ""),
    site_location: String(row.site_location ?? ""),
    primary_product: String(row.primary_product ?? ""),
    estimated_volume:
      typeof row.estimated_volume === "string" ? row.estimated_volume : null,
    boq_notes: typeof row.boq_notes === "string" ? row.boq_notes : null,
    status: isValidStatus(row.status) ? row.status : "new",
    created_at: String(row.created_at ?? ""),
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getSupabaseConfig();
  if (!config.valid) {
    return NextResponse.json(
      { error: config.reason || "Supabase is not configured." },
      { status: 503 }
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY is required in Vercel environment variables to read and manage inquiries.",
      },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("boq_inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("Admin inquiries fetch error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to load inquiries from Supabase." },
      { status: 500 }
    );
  }

  const inquiries = (data ?? []).map((row) =>
    normalizeRow(row as Record<string, unknown>)
  );
  return NextResponse.json({ inquiries });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id || !isValidStatus(body.status)) {
    return NextResponse.json(
      { error: "Valid inquiry ID and status are required." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("boq_inquiries")
    .update({ status: body.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("Admin inquiry status update error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to update inquiry status." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    inquiry: normalizeRow(data as Record<string, unknown>),
  });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") ?? "").trim();
  if (!id) {
    return NextResponse.json(
      { error: "Inquiry ID is required." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("boq_inquiries")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Admin inquiry delete error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to delete inquiry." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
