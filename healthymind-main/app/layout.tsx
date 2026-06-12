import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";

import "./globals.css";
import { siteConfig } from "@/lib/site";
import { ChatWidget } from "@/components/ui/chat-widget";
import { SuppressThreeClockWarning } from "@/components/dev/suppress-three-clock-warning";
import { ThemeInitScript } from "@/components/ui/theme-init-script";
import { PwaRegister } from "@/components/ui/pwa-register";
import { ToastProvider } from "@/components/ui/toast";
import { SupabaseProvider } from "@/components/auth/supabase-provider";


const fontSans = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const fontDisplay = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url)
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontDisplay.variable}`} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="page-shell font-sans antialiased bg-[var(--background)] text-[var(--foreground)]" suppressHydrationWarning>
        <ThemeInitScript />
        <SuppressThreeClockWarning />
        <PwaRegister />
        <ToastProvider>
          <SupabaseProvider>
            {children}
            <ChatWidget />
          </SupabaseProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
