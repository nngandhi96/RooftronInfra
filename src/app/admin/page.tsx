import type { Metadata } from "next";
import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard | Rooftron Infra Solution Pvt. Ltd.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const configured = isAdminPasswordConfigured();
  const authenticated = configured ? await isAdminAuthenticated() : false;

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      isPasswordConfigured={configured}
    />
  );
}
