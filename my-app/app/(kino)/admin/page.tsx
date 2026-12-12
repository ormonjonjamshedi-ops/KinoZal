import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CircleAlert } from "lucide-react";

import { AccountLayout } from "@/components/kino/account-layout";
import { AdminDashboard } from "@/components/kino/admin/dashboard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getDashboard, KinoApiError } from "@/lib/kino/api";
import { readAdminToken } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";
import type { Dashboard } from "@/lib/kino/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "Панели админ", "Панель администратора", "Admin dashboard"),
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage() {
  const token = await readAdminToken();
  if (!token) redirect("/login");

  let dashboard: Dashboard;
  try {
    dashboard = await getDashboard(token);
  } catch (error) {
    if (error instanceof KinoApiError) {
      if (error.status === 401) redirect("/login");
      if (error.status === 403) redirect("/user");
    }

    const locale = await getLocale();

    return (
      <AccountLayout role="admin" title={t(locale, "Панели админ", "Панель администратора", "Admin dashboard")}>
        <Alert variant="destructive" className="max-w-xl p-4">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{t(locale, "Панели админ ҳоло дастрас нест", "Панель администратора недоступна", "Admin dashboard is unavailable")}</AlertTitle>
          <AlertDescription>{t(locale, "Каме баъд саҳифаро аз нав кушоед.", "Откройте страницу чуть позже.", "Try opening the page again shortly.")}</AlertDescription>
        </Alert>
      </AccountLayout>
    );
  }

  return <AdminDashboard dashboard={dashboard} asOf={new Date().toISOString()} />;
}
