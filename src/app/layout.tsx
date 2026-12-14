import type { Metadata, Viewport } from "next";
import { Fredoka, Quicksand } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { ThemePicker } from "@/components/theme-picker";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { isThemeColorValue } from "@/lib/theme-colors";

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Veda's News Hub ✨ — Understand the World. Beyond the Headlines.",
  description:
    "A world news and geopolitical learning platform for students: real international news, plain-English explainers, and a searchable political history archive.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Veda's Hub" },
};

export const viewport: Viewport = {
  themeColor: "#d6256e",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const profile = session?.user?.id
    ? await db.userProfile.findUnique({ where: { userId: session.user.id }, select: { themeColor: true } })
    : null;
  const themeColor = isThemeColorValue(profile?.themeColor) ? profile.themeColor : "pink";
  const needsThemeChoice = Boolean(session?.user?.id) && !isThemeColorValue(profile?.themeColor);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-theme={themeColor}
      className={`${quicksand.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <ServiceWorkerRegister />
          {needsThemeChoice && <ThemePicker mode="modal" />}
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
