import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/[\r\n]+/g, "")
    .trim();
}

export function normalizeSupabaseUrl(rawUrl: string | undefined): string {
  const cleaned = cleanEnvValue(rawUrl).replace(/\/+$/, "");
  if (!cleaned) return "";
  if (/^[a-z0-9-]+\.supabase\.co$/i.test(cleaned)) {
    return `https://${cleaned}`;
  }
  return cleaned;
}

export function getSupabaseConfig(): {
  url: string;
  key: string;
  valid: boolean;
  reason?: string;
} {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key =
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !key) {
    return {
      url,
      key,
      valid: false,
      reason:
        "Supabase credentials are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY).",
    };
  }

  if (
    url.includes("your-project-ref") ||
    key.includes("your-anon-public-key") ||
    key.includes("your-service-role-key")
  ) {
    return {
      url,
      key,
      valid: false,
      reason: "Placeholder Supabase credentials are still set.",
    };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        url,
        key,
        valid: false,
        reason: "NEXT_PUBLIC_SUPABASE_URL must use https:// or http://.",
      };
    }
  } catch {
    return {
      url,
      key,
      valid: false,
      reason: "NEXT_PUBLIC_SUPABASE_URL is not a valid URL.",
    };
  }

  return { url, key, valid: true };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().valid;
}

export function getSupabaseServerClient(): SupabaseClient {
  const { url, key, valid, reason } = getSupabaseConfig();

  if (!valid) {
    throw new Error(
      reason ||
        "Supabase credentials are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

