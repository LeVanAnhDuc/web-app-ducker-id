// libs
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
// types
import type { ReactNode } from "react";
import type { Metadata } from "next";
// components
import Logo from "@/components/Logo";
// others
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function ForcePasswordLayout({
  children,
  params
}: Readonly<{
  children: ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="auth-background flex min-h-screen flex-col items-center justify-center gap-6 p-4"
    >
      <div className="flex items-center gap-2">
        <Logo />
        <span className="text-foreground font-semibold">{t("app.name")}</span>
      </div>
      {children}
    </main>
  );
}
