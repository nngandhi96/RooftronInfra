import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "rooftron_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getAdminPassword(): string {
  return (process.env.ADMIN_DASHBOARD_PASSWORD ?? "").trim();
}

export function isAdminPasswordConfigured(): boolean {
  return getAdminPassword().length > 0;
}

function getSigningSecret(): string {
  const explicit = (process.env.ADMIN_SESSION_SECRET ?? "").trim();
  if (explicit) return explicit;
  const pwd = getAdminPassword();
  const dbKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  ).trim();
  return createHmac("sha256", "rooftron-admin-key-v1")
    .update(`${pwd}:${dbKey}`)
    .digest("hex");
}

function sha256Buffer(value: string): Buffer {
  return createHmac("sha256", "rooftron-pwd-cmp").update(value).digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = getAdminPassword();
  if (!configured || !candidate) return false;
  return timingSafeEqual(
    sha256Buffer(candidate.trim()),
    sha256Buffer(configured)
  );
}

export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = String(expiresAt);
  const sig = createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || !isAdminPasswordConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [expiresStr, providedSig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return false;
  }

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(expiresStr)
    .digest("hex");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(providedBuf, expectedBuf);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export function getAdminCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
