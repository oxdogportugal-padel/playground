import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { auth } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || "B2B Catalog",
  description: "Wholesale ordering, powered by Zoho Inventory",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#16181d",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const { count } = session?.user ? await getCart() : { count: 0 };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {session?.user && <Header />}
        <main className={`mx-auto w-full max-w-xl flex-1 ${session?.user ? "pb-20" : ""}`}>
          {children}
        </main>
        {session?.user && <BottomNav cartCount={count} />}
      </body>
    </html>
  );
}
